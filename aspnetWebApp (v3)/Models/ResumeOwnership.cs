namespace aspnetWebApp.Models;

public static class ResumeOwnership
{
    /// <summary>
    /// The normal rule is strict creator ownership. A narrow recovery rule also
    /// supports legacy rows where the stored creator account email differs from
    /// the resume's own contact email: the already registered account matching
    /// that contact email may manage the mismatched legacy row.
    /// </summary>
    public static bool CanManage(Student resume, string? userId, string? currentEmail)
    {
        if (string.IsNullOrWhiteSpace(userId))
            return false;

        if (string.Equals(resume.UserId, userId, StringComparison.Ordinal))
            return true;

        var ownerEmail = resume.User?.Email;
        var hasLegacyOwnershipMismatch =
            !string.IsNullOrWhiteSpace(ownerEmail) &&
            !string.Equals(ownerEmail, resume.Email, StringComparison.OrdinalIgnoreCase);

        return hasLegacyOwnershipMismatch &&
               !string.IsNullOrWhiteSpace(currentEmail) &&
               string.Equals(resume.Email, currentEmail, StringComparison.OrdinalIgnoreCase);
    }
}
