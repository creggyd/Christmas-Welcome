
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import QRCode from "https://esm.sh/qrcode@1.5.4";
const SUPABASE_URL = "https://cyighuvqkurxeybwbtdo.supabase.co";
const SUPABASE_KEY = "sb_publishable_IzSIoGmKs_lWBRb_OdeGrA_Vk_c7log";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

document.addEventListener("DOMContentLoaded", () => {
    const authSection = document.getElementById("auth-section");
    const dashboardSection = document.getElementById("dashboard-section");
    const authStatus = document.getElementById("auth-status");
    const dashboardStatus = document.getElementById("dashboard-status");
    const publishStatus = document.getElementById("publish-status");

    const signupForm = document.getElementById("signup-form");
    const loginForm = document.getElementById("login-form");
    const logoutButton = document.getElementById("logout-button");
    const greetingForm = document.getElementById("greeting-form");
    const previewButton = document.getElementById("preview-button");
    const publishButton = document.getElementById("publish-button");

    const greetingsList = document.getElementById("greetings-list");
    const userEmail = document.getElementById("user-email");

    const headingInput = document.getElementById("heading");
    const messageInput = document.getElementById("message");
    const closingInput = document.getElementById("closing");
    const greetingIdInput = document.getElementById("greeting-id");
    const mediaInput = document.getElementById("media-file");

    const mediaPreview = document.getElementById("media-preview");
    const greetingPreview = document.getElementById("greeting-preview");
    const shareSection = document.getElementById("share-section");

    let currentUser = null;
    let currentMediaURL = null;
    let currentGreeting = null;

    function showAuth() {
        authSection.hidden = false;
        dashboardSection.hidden = true;
        userEmail.textContent = "";
    }

    function showDashboard(user) {
        currentUser = user;
        authSection.hidden = true;
        dashboardSection.hidden = false;
        userEmail.textContent = user.email || "";
        loadGreetings();
    }

    function showError(element, error) {
        element.textContent = error?.message || String(error);
    }

    function clearForm() {
        greetingForm.reset();
        greetingIdInput.value = "";
        headingInput.value = "Welcome Home, Family!";
        currentGreeting = null;
        mediaPreview.replaceChildren();
        greetingPreview.replaceChildren();
        shareSection.replaceChildren();
        publishStatus.textContent = "";

        if (currentMediaURL) {
            URL.revokeObjectURL(currentMediaURL);
            currentMediaURL = null;
        }
    }

    function getMediaType(file) {
        const name = file.name.toLowerCase();

        if (name.endsWith(".mp3") || file.type === "audio/mpeg") {
            return "audio";
        }

        if (name.endsWith(".mp4") || file.type === "video/mp4") {
            return "video";
        }

        return null;
    }

    // Account registration
    signupForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        authStatus.textContent = "Creating your account...";

        const email = document.getElementById("signup-email").value.trim();
        const password = document.getElementById("signup-password").value;

        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                emailRedirectTo:
                    "https://creggyd.github.io/Christmas-Welcome/admin.html"
            }
        });

        if (error) {
            showError(authStatus, error);
            return;
        }

        if (data.session) {
            authStatus.textContent = "Account created successfully.";
            showDashboard(data.user);
        } else {
            authStatus.textContent =
                "Account created. Please check your email and confirm your address before signing in.";
        }
    });

    // Existing account sign-in
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        authStatus.textContent = "Signing in...";

        const email = document.getElementById("login-email").value.trim();
        const password = document.getElementById("login-password").value;

        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        if (error) {
            showError(authStatus, error);
            return;
        }

        authStatus.textContent = "";
        showDashboard(data.user);
    });

    // Sign out
    logoutButton.addEventListener("click", async () => {
        const { error } = await supabase.auth.signOut();

        if (error) {
            showError(dashboardStatus, error);
            return;
        }

        currentUser = null;
        clearForm();
        greetingsList.replaceChildren();
        dashboardStatus.textContent = "";
        showAuth();
    });

    // Load only the signed-in user's greetings
    async function loadGreetings() {
        greetingsList.textContent = "Loading your greetings...";

        const { data, error } = await supabase
            .from("christmas_greetings")
            .select("id, public_id, heading, message, closing, media_path, media_type, published, updated_at")
            .eq("owner_id", currentUser.id)
            .order("updated_at", { ascending: false });

        if (error) {
            showError(greetingsList, error);
            return;
        }

        greetingsList.replaceChildren();

        if (!data || data.length === 0) {
            greetingsList.textContent =
                "You have not created any greetings yet.";
            return;
        }

        data.forEach((greeting) => {
            const item = document.createElement("div");
            const title = document.createElement("h3");
            const status = document.createElement("p");
            const editButton = document.createElement("button");

            title.textContent = greeting.heading;
            status.textContent = greeting.published
                ? "Published"
                : "Draft";

            editButton.type = "button";
            editButton.textContent = "Edit Greeting";
            editButton.addEventListener("click", () => {
                editGreeting(greeting);
            });

            item.append(title, status, editButton);
            greetingsList.appendChild(item);
        });
    }

    // Load a greeting into the editor
    function editGreeting(greeting) {
        currentGreeting = greeting;

        greetingIdInput.value = greeting.id;
        headingInput.value = greeting.heading;
        messageInput.value = greeting.message;
        closingInput.value = greeting.closing;

        mediaInput.value = "";
        mediaPreview.replaceChildren();
        greetingPreview.replaceChildren();
        shareSection.replaceChildren();

        publishStatus.textContent = greeting.published
            ? "This greeting is already published. Publishing again will update it."
            : "This greeting is currently a draft.";

        dashboardStatus.textContent =
            "Greeting loaded. You can now edit its details.";

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    // Preview the greeting
    previewButton.addEventListener("click", () => {
        greetingPreview.replaceChildren();
        mediaPreview.replaceChildren();

        const title = document.createElement("h2");
        title.textContent = headingInput.value;

        const message = document.createElement("p");
        message.textContent = messageInput.value;

        const closing = document.createElement("p");
        closing.textContent = closingInput.value;

        greetingPreview.append(title, message, closing);

        if (currentMediaURL) {
            URL.revokeObjectURL(currentMediaURL);
            currentMediaURL = null;
        }

        const file = mediaInput.files[0];

        if (file) {
            const mediaType = getMediaType(file);

            if (!mediaType) {
                mediaPreview.textContent =
                    "Please choose an MP3 or MP4 file.";
                return;
            }

            currentMediaURL = URL.createObjectURL(file);

            const player = document.createElement(
                mediaType === "audio" ? "audio" : "video"
            );

            player.src = currentMediaURL;
            player.controls = true;
            player.preload = "metadata";

            if (mediaType === "video") {
                player.playsInline = true;
                player.style.width = "100%";
                player.style.maxWidth = "500px";
            }

            mediaPreview.appendChild(player);
        }
    });

    // Save a greeting as a draft
    greetingForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        if (!currentUser) {
            dashboardStatus.textContent =
                "Please sign in before saving a greeting.";
            return;
        }

        const heading = headingInput.value.trim();
        const message = messageInput.value.trim();
        const closing = closingInput.value.trim();

        if (!heading || !message || !closing) {
            dashboardStatus.textContent =
                "Please complete all greeting fields.";
            return;
        }

        dashboardStatus.textContent = "Saving your greeting...";

        const greetingData = {
            heading,
            message,
            closing,
            updated_at: new Date().toISOString()
        };

        let result;

        if (greetingIdInput.value) {
            result = await supabase
                .from("christmas_greetings")
                .update(greetingData)
                .eq("id", Number(greetingIdInput.value))
                .eq("owner_id", currentUser.id)
                .select("id, public_id, heading, message, closing, media_path, media_type, published")
                .single();
        } else {
            greetingData.owner_id = currentUser.id;

            result = await supabase
                .from("christmas_greetings")
                .insert(greetingData)
                .select("id, public_id, heading, message, closing, media_path, media_type, published")
                .single();
        }

        if (result.error) {
            showError(dashboardStatus, result.error);
            return;
        }

        currentGreeting = result.data;
        greetingIdInput.value = result.data.id;

        dashboardStatus.textContent =
            "Greeting saved successfully as a draft.";

        await loadGreetings();
    });

    // Publish a saved greeting
    publishButton.addEventListener("click", async () => {
        if (!currentUser || !greetingIdInput.value || !currentGreeting) {
            publishStatus.textContent =
                "Please save your greeting before publishing.";
            return;
        }

        publishStatus.textContent = "Preparing your greeting for publishing...";

        const file = mediaInput.files[0];
        let mediaPath = currentGreeting.media_path || null;
        let mediaType = currentGreeting.media_type || null;

        if (file) {
            mediaType = getMediaType(file);

            if (!mediaType) {
                publishStatus.textContent =
                    "Please choose a valid MP3 or MP4 file.";
                return;
            }

            const extension = mediaType === "audio" ? "mp3" : "mp4";
            const filePath =
                `${currentUser.id}/${crypto.randomUUID()}.${extension}`;

            publishStatus.textContent = "Uploading your media...";

            const { error: uploadError } = await supabase
                .storage
                .from("christmas-media")
                .upload(filePath, file, {
                    contentType: mediaType === "audio"
                        ? "audio/mpeg"
                        : "video/mp4",
                    upsert: false
                });

            if (uploadError) {
                showError(publishStatus, uploadError);
                return;
            }

            mediaPath = filePath;
        }

        publishStatus.textContent = "Publishing your greeting...";

        const { data, error } = await supabase
            .from("christmas_greetings")
            .update({
                heading: headingInput.value.trim(),
                message: messageInput.value.trim(),
                closing: closingInput.value.trim(),
                media_path: mediaPath,
                media_type: mediaType,
                published: true,
                updated_at: new Date().toISOString()
            })
            .eq("id", Number(greetingIdInput.value))
            .eq("owner_id", currentUser.id)
            .select("id, public_id, heading, message, closing, media_path, media_type, published")
            .single();

        if (error) {
            showError(publishStatus, error);
            return;
        }

        currentGreeting = data;

        const publicLink =
            `https://creggyd.github.io/Christmas-Welcome/?g=${data.public_id}`;

        shareSection.replaceChildren();

        const heading = document.createElement("h3");
        heading.textContent = "Your greeting is published!";

        const link = document.createElement("a");
        link.href = publicLink;
        link.textContent = publicLink;
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        const copyButton = document.createElement("button");
        copyButton.type = "button";
        copyButton.textContent = "Copy Greeting Link";

        copyButton.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(publicLink);
                copyButton.textContent = "Link Copied!";
            } catch {
                publishStatus.textContent =
                    "Copy was unavailable. Please copy the link above.";
            }
        });

               const qrHeading = document.createElement("h4");
        qrHeading.textContent = "Your Christmas QR Poster";

        // Generate the unique QR code
        const qrDataUrl = await QRCode.toDataURL(publicLink, {
            width: 430,
            margin: 3,
            errorCorrectionLevel: "H"
        });

        // Create the Christmas poster
        const posterCanvas = document.createElement("canvas");
        posterCanvas.width = 900;
        posterCanvas.height = 1200;

        const ctx = posterCanvas.getContext("2d");

        // Background
        ctx.fillStyle = "#fffaf0";
        ctx.fillRect(0, 0, 900, 1200);

        // Decorative borders
        ctx.strokeStyle = "#14532d";
        ctx.lineWidth = 18;
        ctx.strokeRect(25, 25, 850, 1150);

        ctx.strokeStyle = "#c9a227";
        ctx.lineWidth = 5;
        ctx.strokeRect(48, 48, 804, 1104);

        // Heading
        ctx.textAlign = "center";
        ctx.fillStyle = "#14532d";
        ctx.font = "bold 58px Georgia";
        ctx.fillText("A Special Christmas", 450, 155);
        ctx.fillText("Message Awaits!", 450, 225);

        // Invitation
        ctx.fillStyle = "#a11b1b";
        ctx.font = "bold 76px Arial";
        ctx.fillText("SCAN ME!", 450, 355);

        ctx.fillStyle = "#333333";
        ctx.font = "30px Arial";
        ctx.fillText("Scan to receive your special greeting", 450, 410);

        // Load and draw the QR code
        const qrImage = new Image();
        qrImage.src = qrDataUrl;

        await new Promise((resolve, reject) => {
            qrImage.onload = resolve;
            qrImage.onerror = reject;
        });

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(220, 455, 460, 460);
        ctx.drawImage(qrImage, 235, 470, 430, 430);

        // Christmas decorations
        ctx.fillStyle = "#c9a227";
        for (let i = 0; i < 24; i++) {
            const x = 100 + (i % 6) * 140;
            const y = 980 + Math.floor(i / 6) * 25;
            ctx.beginPath();
            ctx.arc(x, y, 5, 0, Math.PI * 2);
            ctx.fill();
        }

        // Footer
        ctx.fillStyle = "#14532d";
        ctx.font = "bold 42px Georgia";
        ctx.fillText("Merry Christmas!", 450, 1065);

        ctx.fillStyle = "#a11b1b";
        ctx.font = "27px Arial";
        ctx.fillText("Wishing you joy, love and happiness.", 450, 1110);

        // Display poster
        posterCanvas.style.display = "block";
        posterCanvas.style.width = "100%";
        posterCanvas.style.maxWidth = "450px";
        posterCanvas.style.height = "auto";
        posterCanvas.style.margin = "20px auto";

        const downloadButton = document.createElement("button");
        downloadButton.type = "button";
        downloadButton.textContent = "Download Christmas QR Poster";

        downloadButton.addEventListener("click", () => {
            const downloadLink = document.createElement("a");
            downloadLink.download = "Christmas-Welcome-QR-Poster.png";
            downloadLink.href = posterCanvas.toDataURL("image/png");
            downloadLink.click();
        });

        shareSection.append(
            heading,
            link,
            copyButton,
            qrHeading,
            posterCanvas,
            downloadButton
        );
        publishStatus.textContent =
            "Your greeting is now published. Share its link with family and friends.";

        await loadGreetings();
    });

    // Restore an existing signed-in session
    async function initialise() {
        const { data, error } = await supabase.auth.getSession();

        if (error) {
            showError(authStatus, error);
            showAuth();
            return;
        }

        if (data.session) {
            showDashboard(data.session.user);
        } else {
            showAuth();
        }
    }

    supabase.auth.onAuthStateChange((event, session) => {
        if (event === "SIGNED_OUT") {
            currentUser = null;
            showAuth();
        } else if (event === "SIGNED_IN" && session) {
            showDashboard(session.user);
        }
    });

    initialise();
});
