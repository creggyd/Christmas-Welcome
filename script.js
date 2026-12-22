document.addEventListener("DOMContentLoaded", function () {

    const previewButton = document.getElementById("preview-button");

    // Only run this section on the editor page
    if (previewButton) {

        previewButton.addEventListener("click", function () {

            const heading = document.getElementById("heading").value;
            const message = document.getElementById("message").value;
            const closing = document.getElementById("closing").value;

            const preview = document.getElementById("greeting-preview");

            preview.innerHTML = `
                <h2>${heading}</h2>
                <p>${message}</p>
                <p>${closing}</p>
            `;

        });

    }

});
