
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://cyighuvqkurxeybwbtdo.supabase.co";

const SUPABASE_KEY = "sb_publishable_IzSIoGmKs_lWBRb_OdeGrA_Vk_c7log";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const heading = document.getElementById("greeting-heading");
const message = document.getElementById("greeting-message");
const closing = document.getElementById("greeting-closing");
const mediaSection = document.getElementById("media-section");
const mediaPlayer = document.getElementById("media-player");
const status = document.getElementById("loading-status");

async function loadGreeting() {
    try {
        const params = new URLSearchParams(window.location.search);
        const publicId = params.get("g");

        if (!publicId) {
            throw new Error("This greeting link is incomplete.");
        }

        status.textContent = "Loading your Christmas greeting...";

        const { data, error } = await supabase
            .from("christmas_greetings")
            .select("heading, message, closing, media_path, media_type")
            .eq("public_id", publicId)
            .eq("published", true)
            .maybeSingle();

        if (error) {
            throw error;
        }

        if (!data) {
            throw new Error("This greeting could not be found or has not been published.");
        }

        heading.textContent = data.heading;
        message.textContent = data.message;
        closing.textContent = data.closing;

        if (data.media_path && data.media_type) {
            const { data: mediaData } = supabase
                .storage
                .from("christmas-media")
                .getPublicUrl(data.media_path);

            if (!mediaData?.publicUrl) {
                throw new Error("Unable to retrieve the greeting media.");
            }

            const player = document.createElement(
                data.media_type === "video" ? "video" : "audio"
            );

            player.controls = true;
            player.preload = "metadata";

            if (data.media_type === "video") {
                player.playsInline = true;
                player.style.width = "100%";
            }

            player.src = mediaData.publicUrl;

            mediaPlayer.replaceChildren(player);
            mediaSection.hidden = false;
        }

        status.textContent = "";

    } catch (error) {
        console.error("Greeting loading error:", error);
        status.textContent = error.message || "Unable to load this greeting.";
        heading.textContent = "Christmas Greeting";
        message.textContent = "We are sorry, but this greeting could not be loaded.";
        closing.textContent = "";
    }
}

loadGreeting();
