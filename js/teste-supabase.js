
import { supabase } from "./supabase.js";

const { data, error } = await supabase.auth.getSession();

if (error) {
    console.error("Erro na conexão:", error.message);
} else {
    console.log("Conexão com Supabase funcionando!");
    console.log("Sessão atual:", data.session);
}

