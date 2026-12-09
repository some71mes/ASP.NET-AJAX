import { useUser } from "../context/UserContext";

function ProfileCard() {
    const { userName, avatar } = useUser();

    return (
        <section className="profile-card">
            <div className="profile">
                <div className="avatar">
                    {avatar ? (
                        <img src={avatar} alt="avatar" className="avatar-preview" />
                    ) : (
                        <div className="avatar-placeholder">
                            {userName.charAt(0).toUpperCase() || "A"}
                        </div>
                    )}
                </div>
                <div className="profile-info">
                    <h2>{userName}</h2>
                    <p>@andrey_matosian</p>
                </div>
            </div>
            <p className="profile-description">
                Добро пожаловать на мою страницу!
            </p>
        </section>
    )
}

export default ProfileCard;
