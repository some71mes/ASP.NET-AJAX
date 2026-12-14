using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using Microsoft.EntityFrameworkCore;
using aspnetWebApp.Data;
using aspnetWebApp.Models;

namespace aspnetWebApp.Pages;

[Authorize]
public class ProfileModel : PageModel
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly SignInManager<ApplicationUser> _signInManager;
    private readonly ApplicationDbContext _context;
    private readonly IWebHostEnvironment _environment;

    public ProfileModel(
        UserManager<ApplicationUser> userManager,
        SignInManager<ApplicationUser> signInManager,
        ApplicationDbContext context,
        IWebHostEnvironment environment)
    {
        _userManager = userManager;
        _signInManager = signInManager;
        _context = context;
        _environment = environment;
    }

    public ApplicationUser CurrentUser { get; private set; } = new();
    public int ResumeCount { get; private set; }

    [BindProperty]
    public ProfileInput Profile { get; set; } = new();

    [BindProperty]
    public PasswordInput Password { get; set; } = new();

    public class ProfileInput
    {
        [Required(ErrorMessage = "Укажите имя")]
        [StringLength(80, ErrorMessage = "Имя не должно превышать 80 символов")]
        public string DisplayName { get; set; } = "";

        [Required(ErrorMessage = "Укажите email")]
        [EmailAddress(ErrorMessage = "Введите корректный email")]
        public string Email { get; set; } = "";

        [Required(ErrorMessage = "Введите текущий пароль для подтверждения")]
        [DataType(DataType.Password)]
        public string CurrentPassword { get; set; } = "";

        public IFormFile? Avatar { get; set; }
        public bool RemoveAvatar { get; set; }
    }

    public class PasswordInput
    {
        [Required(ErrorMessage = "Введите старый пароль")]
        [DataType(DataType.Password)]
        public string CurrentPassword { get; set; } = "";

        [Required(ErrorMessage = "Введите новый пароль")]
        [MinLength(6, ErrorMessage = "Новый пароль должен содержать минимум 6 символов")]
        [DataType(DataType.Password)]
        public string NewPassword { get; set; } = "";

        [Required(ErrorMessage = "Повторите новый пароль")]
        [Compare(nameof(NewPassword), ErrorMessage = "Новые пароли не совпадают")]
        [DataType(DataType.Password)]
        public string ConfirmNewPassword { get; set; } = "";
    }

    public async Task<IActionResult> OnGetAsync()
    {
        await LoadProfileAsync();
        return Page();
    }

    public async Task<IActionResult> OnPostUpdateProfileAsync()
    {
        ModelState.Remove("Password.CurrentPassword");
        ModelState.Remove("Password.NewPassword");
        ModelState.Remove("Password.ConfirmNewPassword");

        var user = await _userManager.GetUserAsync(User);
        if (user == null)
            return Challenge();

        if (!ModelState.IsValid)
        {
            await LoadProfileAsync(user);
            return Page();
        }

        if (!await _userManager.CheckPasswordAsync(user, Profile.CurrentPassword))
        {
            ModelState.AddModelError("Profile.CurrentPassword", "Неверный текущий пароль.");
            await LoadProfileAsync(user);
            return Page();
        }

        var normalizedEmail = _userManager.NormalizeEmail(Profile.Email);
        var existingUser = await _userManager.FindByEmailAsync(Profile.Email.Trim());
        if (existingUser != null && existingUser.Id != user.Id)
        {
            ModelState.AddModelError("Profile.Email", "Этот email уже используется.");
            await LoadProfileAsync(user);
            return Page();
        }

        string? oldAvatar = user.AvatarPath;
        string? newAvatarPath = null;

        if (Profile.Avatar != null && Profile.Avatar.Length > 0)
        {
            if (Profile.Avatar.Length > 2 * 1024 * 1024)
            {
                ModelState.AddModelError("Profile.Avatar", "Размер изображения не должен превышать 2 МБ.");
                await LoadProfileAsync(user);
                return Page();
            }

            var allowedTypes = new Dictionary<string, string>
            {
                ["image/jpeg"] = ".jpg",
                ["image/png"] = ".png",
                ["image/webp"] = ".webp"
            };

            if (!allowedTypes.TryGetValue(Profile.Avatar.ContentType, out var extension))
            {
                ModelState.AddModelError("Profile.Avatar", "Поддерживаются только JPG, PNG и WEBP.");
                await LoadProfileAsync(user);
                return Page();
            }

            var avatarDirectory = Path.Combine(_environment.WebRootPath, "uploads", "avatars");
            Directory.CreateDirectory(avatarDirectory);
            var fileName = $"{Guid.NewGuid():N}{extension}";
            var filePath = Path.Combine(avatarDirectory, fileName);

            await using (var stream = System.IO.File.Create(filePath))
                await Profile.Avatar.CopyToAsync(stream);

            newAvatarPath = $"/uploads/avatars/{fileName}";
        }

        if (Profile.RemoveAvatar)
        {
            user.AvatarPath = null;
        }
        else if (newAvatarPath != null)
        {
            user.AvatarPath = newAvatarPath;
        }

        user.DisplayName = Profile.DisplayName.Trim();

        var emailResult = await _userManager.SetEmailAsync(user, Profile.Email.Trim());
        if (!emailResult.Succeeded)
        {
            if (newAvatarPath != null)
                DeleteAvatarFile(newAvatarPath);

            foreach (var error in emailResult.Errors)
                ModelState.AddModelError("Profile.Email", error.Description);

            await LoadProfileAsync(user);
            return Page();
        }

        var usernameResult = await _userManager.SetUserNameAsync(user, Profile.Email.Trim());
        if (!usernameResult.Succeeded)
        {
            foreach (var error in usernameResult.Errors)
                ModelState.AddModelError("Profile.Email", error.Description);

            await LoadProfileAsync(user);
            return Page();
        }

        var updateResult = await _userManager.UpdateAsync(user);
        if (!updateResult.Succeeded)
        {
            foreach (var error in updateResult.Errors)
                ModelState.AddModelError(string.Empty, error.Description);

            await LoadProfileAsync(user);
            return Page();
        }

        await _signInManager.RefreshSignInAsync(user);

        if ((Profile.RemoveAvatar || newAvatarPath != null) && !string.IsNullOrWhiteSpace(oldAvatar))
            DeleteAvatarFile(oldAvatar);

        TempData["ProfileSuccess"] = "Данные профиля успешно обновлены.";
        return RedirectToPage();
    }

    public async Task<IActionResult> OnPostChangePasswordAsync()
    {
        ModelState.Remove("Profile.DisplayName");
        ModelState.Remove("Profile.Email");
        ModelState.Remove("Profile.CurrentPassword");

        var user = await _userManager.GetUserAsync(User);
        if (user == null)
            return Challenge();

        if (!ModelState.IsValid)
        {
            await LoadProfileAsync(user);
            return Page();
        }

        var result = await _userManager.ChangePasswordAsync(
            user,
            Password.CurrentPassword,
            Password.NewPassword);

        if (!result.Succeeded)
        {
            foreach (var error in result.Errors)
                ModelState.AddModelError("Password.NewPassword", error.Description);

            await LoadProfileAsync(user);
            return Page();
        }

        await _signInManager.RefreshSignInAsync(user);
        TempData["PasswordSuccess"] = "Пароль успешно изменён.";
        return RedirectToPage();
    }

    private async Task LoadProfileAsync(ApplicationUser? user = null)
    {
        user ??= await _userManager.GetUserAsync(User);
        if (user == null)
            return;

        CurrentUser = user;
        var userResumes = await _context.Students
            .AsNoTracking()
            .Include(student => student.User)
            .ToListAsync();
        ResumeCount = userResumes.Count(student =>
            ResumeOwnership.CanManage(student, user.Id, user.Email));

        if (string.IsNullOrWhiteSpace(Profile.DisplayName))
            Profile.DisplayName = string.IsNullOrWhiteSpace(user.DisplayName)
                ? user.Email?.Split('@')[0] ?? "Пользователь"
                : user.DisplayName;

        if (string.IsNullOrWhiteSpace(Profile.Email))
            Profile.Email = user.Email ?? "";
    }

    private void DeleteAvatarFile(string relativePath)
    {
        if (!relativePath.StartsWith("/uploads/avatars/", StringComparison.Ordinal))
            return;

        var fileName = Path.GetFileName(relativePath);
        var fullPath = Path.Combine(_environment.WebRootPath, "uploads", "avatars", fileName);
        if (System.IO.File.Exists(fullPath))
            System.IO.File.Delete(fullPath);
    }
}
