using aspnetWebApp.Data;
using aspnetWebApp.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace aspnetWebApp.Pages;

public class ResumesModel : PageModel
{
    private readonly ApplicationDbContext _context;
    private readonly ILogger<ResumesModel> _logger;

    public ResumesModel(ApplicationDbContext context, ILogger<ResumesModel> logger)
    {
        _context = context;
        _logger = logger;
    }

    public List<Student> Students { get; private set; } = new();
    public List<string> Specialities { get; private set; } = new();
    public string Search { get; private set; } = "";
    public string SpecialityFilter { get; private set; } = "";
    public string? CurrentUserId { get; private set; }
    public string? CurrentUserEmail { get; private set; }

    public bool CanManage(Student student) =>
        ResumeOwnership.CanManage(student, CurrentUserId, CurrentUserEmail);

    public async Task OnGetAsync(string? search, string? specialityFilter)
    {
        CurrentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        CurrentUserEmail = User.FindFirstValue(ClaimTypes.Email) ?? User.Identity?.Name;
        Search = search?.Trim() ?? "";
        SpecialityFilter = specialityFilter?.Trim() ?? "";

        // Filter names in .NET so case-insensitive search works for Russian and other Unicode text
        // on every SQLite build, not only for ASCII characters.
        var allStudents = await _context.Students
            .AsNoTracking()
            .Include(student => student.User)
            .ToListAsync();
        Specialities = allStudents
            .Select(student => student.Speciality)
            .Where(value => !string.IsNullOrWhiteSpace(value))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .OrderBy(value => value)
            .ToList();

        IEnumerable<Student> filtered = allStudents;
        if (!string.IsNullOrWhiteSpace(Search))
            filtered = filtered.Where(student => student.Name.Contains(Search, StringComparison.OrdinalIgnoreCase));
        if (!string.IsNullOrWhiteSpace(SpecialityFilter))
            filtered = filtered.Where(student => string.Equals(student.Speciality, SpecialityFilter, StringComparison.OrdinalIgnoreCase));

        Students = filtered.OrderBy(student => student.Name).ToList();
    }

    public async Task<IActionResult> OnPostDeleteAsync(int id, string? search, string? specialityFilter)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
            return Challenge();

        var currentEmail = User.FindFirstValue(ClaimTypes.Email) ?? User.Identity?.Name;
        var student = await _context.Students
            .Include(item => item.User)
            .FirstOrDefaultAsync(item => item.Id == id);

        if (student == null || !ResumeOwnership.CanManage(student, userId, currentEmail))
        {
            TempData["ResumeActionError"] = "Резюме не найдено или у вас нет прав на его удаление.";
            return RedirectToPage(new { search, specialityFilter });
        }

        try
        {
            _context.Students.Remove(student);
            await _context.SaveChangesAsync();
            TempData["ResumeDeleted"] = "Резюме удалено.";
        }
        catch (DbUpdateException exception)
        {
            _logger.LogError(exception, "Не удалось удалить резюме {ResumeId} пользователя {UserId}.", id, userId);
            TempData["ResumeActionError"] = "Не удалось удалить резюме. Попробуйте ещё раз.";
        }

        return RedirectToPage(new { search, specialityFilter });
    }
}
