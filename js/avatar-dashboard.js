import { supabase } from "./supabase.js";

const textoPerfil = document.querySelector("#icone-perfil-dashboard + span");

async function carregarAvatarDashboard() {
    const foto = document.querySelector("#foto-perfil-dashboard");
    const icone = document.querySelector("#icone-perfil-dashboard");

    const { data: { user }, error } = await supabase.auth.getUser();

    if (error || !user) {
        return;
    }

    const avatarUrl = user.user_metadata?.avatar_url;

    if (!avatarUrl) {
        return;
    }

    foto.src = avatarUrl;
    foto.hidden = false;
    icone.hidden = true;
    textoPerfil.hidden = true;
}

carregarAvatarDashboard();