import { useUser } from "../context/UserContext";
import { useRef, useState } from "react";
import UserAvatar from "../components/UserAvatar";

function Settings() {
    const { userName, setUserName, username, bio, location, website, updateProfile, avatar, setAvatar } = useUser();
    const [error, setError] = useState("");
    const [saved, setSaved] = useState(false);
    const fileInputRef = useRef(null);

    function handleAvatarChange(event) {
        const file = event.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith("image/")) {
            setError("Выберите файл изображения."); event.target.value = ""; return;
        }
        if (file.size > 2 * 1024 * 1024) {
            setError("Размер аватарки не должен превышать 2 МБ."); event.target.value = ""; return;
        }
        const reader = new FileReader();
        reader.onload = () => { setAvatar(reader.result); setError(""); };
        reader.onerror = () => setError("Не удалось прочитать изображение.");
        reader.readAsDataURL(file);
    }

    function saveProfile(event) {
        event.preventDefault();
        if (!userName.trim() || !username.trim()) {
            setError("Имя и имя пользователя не могут быть пустыми."); return;
        }
        updateProfile({ userName: userName.trim(), username: username.trim().replace(/^@/, "").replace(/\s/g, ""), bio: bio.trim(), location: location.trim(), website: website.trim() });
        setSaved(true); setError("");
        window.setTimeout(() => setSaved(false), 2500);
    }

    function removeAvatar() {
        setAvatar(""); setError("");
        if (fileInputRef.current) fileInputRef.current.value = "";
    }

    return (
        <section className="page">
            <h1>Настройки профиля</h1>
            <p className="page-description">Управляйте фотографией и информацией, которая отображается на вашей странице.</p>
            <form className="settings-profile-form" onSubmit={saveProfile}>
                <div className="settings-avatar">
                    <UserAvatar size="profile" />
                    <div className="avatar-controls">
                        <h3>Фотография профиля</h3>
                        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleAvatarChange} />
                        <p>Изображение до 2 МБ. Оно будет отображаться рядом с вашими публикациями и комментариями.</p>
                        {avatar && <button className="secondary-button" type="button" onClick={removeAvatar}>Удалить фото</button>}
                    </div>
                </div>
                <label className="settings-field">Имя и фамилия
                    <input type="text" value={userName} onChange={(event) => setUserName(event.target.value)} maxLength={60} />
                </label>
                <label className="settings-field">Имя пользователя
                    <input type="text" value={username} onChange={(event) => updateProfile({ username: event.target.value })} placeholder="username" maxLength={30} />
                </label>
                <label className="settings-field">О себе
                    <textarea value={bio} onChange={(event) => updateProfile({ bio: event.target.value })} placeholder="Расскажите немного о себе..." maxLength={250} />
                </label>
                <label className="settings-field">Местоположение
                    <input type="text" value={location} onChange={(event) => updateProfile({ location: event.target.value })} placeholder="Например, Сочи" maxLength={80} />
                </label>
                <label className="settings-field">Сайт или ссылка
                    <input type="text" value={website} onChange={(event) => updateProfile({ website: event.target.value })} placeholder="https://example.com" maxLength={150} />
                </label>
                {error && <p className="form-error">{error}</p>}
                {saved && <p className="form-success">Изменения профиля сохранены.</p>}
                <button className="primary-button" type="submit">Сохранить профиль</button>
            </form>
        </section>
    );
}

export default Settings;
