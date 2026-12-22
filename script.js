
document.addEventListener("DOMContentLoaded", function () {

    const previewButton = document.getElementById("preview-button");
    const publishButton = document.getElementById("publish-button");

    let currentMediaURL = null;

    // Greeting preview
    if (previewButton) {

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
    }

    // Prepare greeting for publishing
    if (publishButton) {

        publishButton.addEventListener("click", function () {

            const heading = document.getElementById("heading").value.trim();
            const message = document.getElementById("message").value.trim();
            const closing = document.getElementById("closing").value.trim();

            const mediaFile = document.getElementById("media-file").files[0];
            const status = document.getElementById("publish-status");

            if (!heading || !message || !closing || !mediaFile) {
                status.textContent =
                    "Please complete all greeting fields and select an MP3 or MP4 file.";
                return;
            }

            const isMP3 = mediaFile.name.toLowerCase().endsWith(".mp3");
            const isMP4 = mediaFile.name.toLowerCase().endsWith(".mp4");

            if (!isMP3 && !isMP4) {
                status.textContent =
                    "Please select a valid MP3 or MP4 file.";
                return;
            }

            const greetingData = {
                heading: heading,
                message: message,
                closing: closing,
                mediaFile: mediaFile.name,
                mediaType: isMP3 ? "audio" : "video"
            };

            const fileContent = JSON.stringify(greetingData, null, 2);

            const blob = new Blob(
                [fileContent],
                { type: "application/json" }
            );

            const downloadURL = URL.createObjectURL(blob);

            const downloadLink = document.createElement("a");
            downloadLink.href = downloadURL;
            downloadLink.download = "christmas-content.json";

            document.body.appendChild(downloadLink);
            downloadLink.click();
            downloadLink.remove();

            URL.revokeObjectURL(downloadURL);

            status.textContent =
                "Greeting details prepared! Upload christmas-content.json to your repository root and your selected media file to the assets folder. Then commit both files to publish the greeting.";

        });
    }

});
