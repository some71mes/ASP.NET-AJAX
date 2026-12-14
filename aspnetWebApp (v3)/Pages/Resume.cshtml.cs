using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using Microsoft.EntityFrameworkCore;
using aspnetWebApp.Models;
using aspnetWebApp.Data;
using System.Security.Claims;

namespace aspnetWebApp.Pages;

public class ResumeModel : PageModel
{
    private readonly ApplicationDbContext _context;
    public ResumeModel(ApplicationDbContext context)
    {
        _context = context;
    }
    public Student Resume { get; set; } = new();
    public bool CanEdit { get; private set; }
    public async Task<IActionResult> OnGetAsync(int id)
    {
        var student = await _context.Students
            .AsNoTracking()
            .Include(student => student.User)
            .FirstOrDefaultAsync(student => student.Id == id);
        if (student == null)
        {
            return NotFound();
        }
        Resume = student;
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var currentEmail = User.FindFirstValue(ClaimTypes.Email) ?? User.Identity?.Name;
        CanEdit = ResumeOwnership.CanManage(student, userId, currentEmail);
        return Page();
    }
}
