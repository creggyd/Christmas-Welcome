
document.addEventListener("DOMContentLoaded", function () {

    const previewButton = document.getElementById("preview-button");

    if (!previewButton) return;

    let currentMediaURL = null;

    previewButton.addEventListener("click", function () {

        const heading = document.getElementById("heading").value;
        const message = document.getElementById("message").value;
        const closing = document.getElementById("closing").value;

        const mediaFile = document.getElementById("media-file").files[0];
        const preview = document.getElementById("greeting-preview");
        const mediaPreview = document.getElementById("media-preview");

        preview.replaceChildren();
        mediaPreview.replaceChildren();

        const title = document.createElement("h2");
        title.textContent = heading;
        preview.appendChild(title);

        const greeting = document.createElement("p");
        greeting.textContent = message;
        preview.appendChild(greeting);

        if (currentMediaURL) {
            URL.revokeObjectURL(currentMediaURL);
            currentMediaURL = null;
        }

        if (mediaFile) {

            const isMP3 = mediaFile.name.toLowerCase().endsWith(".mp3");
            const isMP4 = mediaFile.name.toLowerCase().endsWith(".mp4");

            if (!isMP3 && !isMP4) {
                mediaPreview.textContent =
                    "Please select an MP3 or MP4 file.";
            } else {

                currentMediaURL = URL.createObjectURL(mediaFile);

                const player = document.createElement(
                    isMP3 ? "audio" : "video"
                );

                player.src = currentMediaURL;
                player.controls = true;
                player.preload = "metadata";

                if (isMP4) {
                    player.playsInline = true;
                    player.style.width = "100%";
                    player.style.maxWidth = "500px";
                }

                mediaPreview.appendChild(player);
            }
        }

        const closingMessage = document.createElement("p");
        closingMessage.textContent = closing;
        preview.appendChild(closingMessage);

    });

});
