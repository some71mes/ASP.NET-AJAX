using aspnetWebApp.Models;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;

namespace aspnetWebApp.Data;

public class ApplicationDbContext : IdentityDbContext<ApplicationUser>
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<Student> Students { get; set; }

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.Entity<Student>()
            .Property(student => student.Technologies)
            .HasConversion(
                technologies => JsonSerializer.Serialize(technologies ?? Array.Empty<string>(), (JsonSerializerOptions?)null),
                technologies => DeserializeTechnologies(technologies));

        builder.Entity<Student>()
            .HasOne(student => student.User)
            .WithMany()
            .HasForeignKey(student => student.UserId)
            .OnDelete(DeleteBehavior.Cascade);
    }

    private static string[] DeserializeTechnologies(string? json)
    {
        if (string.IsNullOrWhiteSpace(json))
            return Array.Empty<string>();

        try
        {
            var values = JsonSerializer.Deserialize<string[]>(json, (JsonSerializerOptions?)null)
                ?? Array.Empty<string>();
            return NormalizeLegacyTechnologies(values);
        }
        catch (JsonException)
        {
            // A malformed/legacy value should not prevent the entire catalogue from loading.
            return Array.Empty<string>();
        }
    }

    private static string[] NormalizeLegacyTechnologies(string[] values)
    {
        var known = new[] { "HTML/CSS", "JavaScript", "C#", "Python" };
        var normalized = new List<string>();

        foreach (var rawValue in values)
        {
            var value = rawValue?.Trim() ?? "";
            if (value.Length == 0)
                continue;

            // Early versions sometimes saved all checked options as one concatenated value.
            var remainder = value;
            var parts = new List<string>();
            while (remainder.Length > 0)
            {
                var match = known.FirstOrDefault(item => remainder.StartsWith(item, StringComparison.OrdinalIgnoreCase));
                if (match == null)
                {
                    parts.Clear();
                    break;
                }

                parts.Add(match);
                remainder = remainder[match.Length..];
            }

            if (parts.Count > 1 && remainder.Length == 0)
                normalized.AddRange(parts);
            else
                normalized.Add(value);
        }

        return normalized.Distinct(StringComparer.OrdinalIgnoreCase).ToArray();
    }
}
