using System.ComponentModel.DataAnnotations;

namespace aspnetWebApp.Models;

/// <summary>
/// Validated form model for creating and editing a resume.
/// It deliberately does not expose ownership fields such as Student.UserId.
/// </summary>
public class ResumeInput
{
    [Required(ErrorMessage = "Укажите имя и фамилию.")]
    [StringLength(120, ErrorMessage = "Имя не должно превышать 120 символов.")]
    public string Name { get; set; } = "";

    [Required(ErrorMessage = "Укажите номер телефона.")]
    [StringLength(30, ErrorMessage = "Телефон не должен превышать 30 символов.")]
    public string Phone { get; set; } = "";

    [Required(ErrorMessage = "Укажите email.")]
    [EmailAddress(ErrorMessage = "Введите корректный email.")]
    [StringLength(256, ErrorMessage = "Email слишком длинный.")]
    public string Email { get; set; } = "";

    [Required(ErrorMessage = "Выберите специальность.")]
    [RegularExpression("^(Программирование|Дизайн|Маркетинг)$", ErrorMessage = "Выберите специальность из списка.")]
    public string Speciality { get; set; } = "";

    [Required(ErrorMessage = "Выберите курс.")]
    [RegularExpression("^[1-4] курс$", ErrorMessage = "Выберите курс из списка.")]
    public string Course { get; set; } = "";

    [Required(ErrorMessage = "Укажите дату рождения.")]
    [RegularExpression("^\\d{4}-\\d{2}-\\d{2}$", ErrorMessage = "Укажите корректную дату рождения.")]
    public string BirthDate { get; set; } = "";

    public string[] Technologies { get; set; } = Array.Empty<string>();
}
