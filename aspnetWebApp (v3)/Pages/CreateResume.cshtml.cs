using aspnetWebApp.Data;
using aspnetWebApp.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using System.Globalization;

namespace aspnetWebApp.Pages;

[Authorize]
public class CreateResumeModel : PageModel
{
    private readonly ApplicationDbContext _context;
    private readonly ILogger<CreateResumeModel> _logger;

    public CreateResumeModel(ApplicationDbContext context, ILogger<CreateResumeModel> logger)
    {
        _context = context;
        _logger = logger;
    }

    [BindProperty]
    public ResumeInput Input { get; set; } = new();

    public void OnGet()
    {
    }

    public async Task<IActionResult> OnPostAsync()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(userId))
            return Challenge();

        if (ModelState.IsValid && !DateOnly.TryParseExact(Input.BirthDate, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out _))
            ModelState.AddModelError("Input.BirthDate", "Укажите существующую дату в календаре.");

        if (!ModelState.IsValid)
            return Page();

        var allowedTechnologies = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            "HTML/CSS", "JavaScript", "C#", "Python"
        };

        var student = new Student
        {
            Name = Input.Name.Trim(),
            Phone = Input.Phone.Trim(),
            Email = Input.Email.Trim(),
            Speciality = Input.Speciality.Trim(),
            Course = Input.Course.Trim(),
            BirthDate = Input.BirthDate.Trim(),
            Technologies = (Input.Technologies ?? Array.Empty<string>())
                .Where(value => !string.IsNullOrWhiteSpace(value) && allowedTechnologies.Contains(value.Trim()))
                .Select(value => value.Trim())
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToArray(),
            // Ownership is always assigned on the server, never taken from the form.
            UserId = userId
        };

        _context.Students.Add(student);
        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateException exception)
        {
            _logger.LogError(exception, "Не удалось сохранить резюме пользователя {UserId}.", userId);
            ModelState.AddModelError(string.Empty, "Не удалось сохранить резюме. Проверьте данные и попробуйте ещё раз.");
            return Page();
        }

        TempData["ResumeCreated"] = "Резюме успешно создано.";
        return RedirectToPage("/Resume", new { id = student.Id });
    }
}
