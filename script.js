
document.addEventListener("DOMContentLoaded", function () {

    const previewButton = document.getElementById("preview-button");

    // Run only on the greeting editor page
    if (!previewButton) return;

    previewButton.addEventListener("click", function () {

        const heading = document.getElementById("heading").value;
        const message = document.getElementById("message").value;
        const closing = document.getElementById("closing").value;
        const videoUrl = document.getElementById("video-url").value.trim();

        const preview = document.getElementById("greeting-preview");

        // Clear the previous preview
        preview.replaceChildren();

        // Display heading
        const title = document.createElement("h2");
        title.textContent = heading;
        preview.appendChild(title);

        // Display greeting
        const greeting = document.createElement("p");
        greeting.textContent = message;
        preview.appendChild(greeting);

        // Convert YouTube link into a video ID
        function getYouTubeID(url) {
            try {
                const parsed = new URL(url);
                const host = parsed.hostname.replace(/^www\./, "");

                let videoID = "";

                if (host === "youtu.be") {
                    videoID = parsed.pathname.split("/")[1];
                } else if (
                    host === "youtube.com" ||
                    host === "m.youtube.com" ||
                    host === "youtube-nocookie.com"
                ) {
                    videoID = parsed.searchParams.get("v") || "";

                    if (!videoID) {
                        const parts = parsed.pathname.split("/");
                        const type = parts[1];

                        if (["embed", "shorts", "live"].includes(type)) {
                            videoID = parts[2] || "";
                        }
                    }
                }

                return /^[a-zA-Z0-9_-]{11}$/.test(videoID)
                    ? videoID
                    : null;

            } catch {
                return null;
            }
        }

        // Display independent YouTube player
        if (videoUrl) {

            const videoID = getYouTubeID(videoUrl);

            if (videoID) {

                const videoFrame = document.createElement("iframe");

                videoFrame.src =
                    `https://www.youtube-nocookie.com/embed/${videoID}?start=0&playsinline=1&rel=0`;

                videoFrame.title = "Christmas Greeting Video";
                videoFrame.allow =
                    "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";

                videoFrame.allowFullscreen = true;
                videoFrame.style.width = "100%";
                videoFrame.style.aspectRatio = "16 / 9";
                videoFrame.style.border = "0";

                preview.appendChild(videoFrame);

            } else {

                const error = document.createElement("p");
                error.textContent = "Please enter a valid YouTube video link.";
                preview.appendChild(error);

            }
        }

        // Display closing message
        const closingMessage = document.createElement("p");
        closingMessage.textContent = closing;
        preview.appendChild(closingMessage);

    });

});
