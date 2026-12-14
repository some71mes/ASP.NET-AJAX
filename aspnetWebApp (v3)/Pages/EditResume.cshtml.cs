using aspnetWebApp.Data;
using aspnetWebApp.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using System.Globalization;
using System.ComponentModel.DataAnnotations;

namespace aspnetWebApp.Pages;

[Authorize]
public class EditResumeModel : PageModel
{
    private readonly ApplicationDbContext _context;
    private readonly ILogger<EditResumeModel> _logger;

    public EditResumeModel(ApplicationDbContext context, ILogger<EditResumeModel> logger)
    {
        _context = context;
        _logger = logger;
    }

    [BindProperty]
    public ResumeInput Input { get; set; } = new();

    public int Id { get; private set; }

    [BindProperty]
    [StringLength(1000, ErrorMessage = "Список технологий не должен превышать 1000 символов.")]
    public string TechnologiesText { get; set; } = "";

    public async Task<IActionResult> OnGetAsync(int id)
    {
        Id = id;
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
            return Challenge();

        var currentEmail = User.FindFirstValue(ClaimTypes.Email) ?? User.Identity?.Name;
        var student = await _context.Students
            .AsNoTracking()
            .Include(item => item.User)
            .FirstOrDefaultAsync(item => item.Id == id);

        if (student == null || !ResumeOwnership.CanManage(student, userId, currentEmail))
            return NotFound();

        Input = new ResumeInput
        {
            Name = student.Name,
            Phone = student.Phone,
            Email = student.Email,
            Speciality = student.Speciality,
            Course = student.Course,
            BirthDate = student.BirthDate,
            Technologies = student.Technologies.ToArray()
        };
        TechnologiesText = string.Join(", ", student.Technologies);
        return Page();
    }

    public async Task<IActionResult> OnPostAsync(int id)
    {
        Id = id;
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
            return Challenge();

        // Normal access is based on creator ID. Legacy ownership can be recovered
        // only when the current account email exactly matches the resume contact email.
        var currentEmail = User.FindFirstValue(ClaimTypes.Email) ?? User.Identity?.Name;
        var student = await _context.Students
            .Include(item => item.User)
            .FirstOrDefaultAsync(item => item.Id == id);

        if (student == null || !ResumeOwnership.CanManage(student, userId, currentEmail))
            return NotFound();

        if (ModelState.IsValid && !DateOnly.TryParseExact(Input.BirthDate, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out _))
            ModelState.AddModelError("Input.BirthDate", "Укажите существующую дату в календаре.");

        if (!ModelState.IsValid)
            return Page();

        // Claim a legacy mismatched row after the matching account saves an edit.
        student.UserId = userId;
        student.Name = Input.Name.Trim();
        student.Phone = Input.Phone.Trim();
        student.Email = Input.Email.Trim();
        student.Speciality = Input.Speciality.Trim();
        student.Course = Input.Course.Trim();
        student.BirthDate = Input.BirthDate.Trim();
        student.Technologies = (TechnologiesText ?? "")
            .Split(new[] { ',', ';', '\r', '\n' }, StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Where(value => value.Length > 0 && value.Length <= 80)
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .Take(40)
            .ToArray();

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateException exception)
        {
            _logger.LogError(exception, "Не удалось обновить резюме {ResumeId} пользователя {UserId}.", id, userId);
            ModelState.AddModelError(string.Empty, "Не удалось сохранить изменения. Попробуйте ещё раз.");
            return Page();
        }

        TempData["ResumeUpdated"] = "Изменения резюме сохранены.";
        return RedirectToPage("/Resume", new { id = student.Id });
    }
}
