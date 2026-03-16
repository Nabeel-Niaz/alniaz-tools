// ===============================
// Alniaz Tools - Main Script
// ===============================

document.addEventListener("DOMContentLoaded", () => {

    console.log("Alniaz Tools Script Loaded");

    // ===============================
    // SHARE WEBSITE FUNCTION
    // ===============================
    const shareBtn = document.getElementById("shareBtn");

    if (shareBtn) {
        shareBtn.addEventListener("click", async () => {

            const shareData = {
                title: "Alniaz Tools",
                text: "Free Online Tools for Images, Text, Developers, and Utilities.",
                url: window.location.href
            };

            if (navigator.share) {
                // Modern browsers
                try {
                    await navigator.share(shareData);
                    console.log("Shared successfully");
                } catch (err) {
                    console.log("Share cancelled", err);
                }
            } else {
                // Fallback for unsupported browsers
                copyLink();
                alert("Link copied! You can now share it.");
            }
        });
    }

    // ===============================
    // COPY LINK FUNCTION
    // ===============================
    function copyLink() {
        const url = window.location.href;
        navigator.clipboard.writeText(url)
            .then(() => console.log("Link copied"))
            .catch(err => console.error("Copy failed", err));
    }

    // ===============================
    // TOOL CARD CLICK ANIMATION
    // ===============================
    const cards = document.querySelectorAll(".tool-card, .card");

    cards.forEach(card => {
        card.addEventListener("click", () => {
            card.style.transform = "scale(0.97)";
            setTimeout(() => card.style.transform = "", 150);
        });
    });

    // ===============================
    // SHARE DIRECT LINKS
    // ===============================
    const pageURL = encodeURIComponent(window.location.href);
    const pageTitle = encodeURIComponent(document.title);

    const whatsapp = document.getElementById("whatsappShare");
    const facebook = document.getElementById("facebookShare");
    const twitter = document.getElementById("twitterShare");
    const copyBtn = document.getElementById("copyLink");

    if (whatsapp) whatsapp.href = `https://wa.me/?text=${pageTitle} ${pageURL}`;
    if (facebook) facebook.href = `https://www.facebook.com/sharer/sharer.php?u=${pageURL}`;
    if (twitter) twitter.href = `https://twitter.com/intent/tweet?url=${pageURL}`;

    if (copyBtn) {
        copyBtn.addEventListener("click", () => {
            navigator.clipboard.writeText(decodeURIComponent(pageURL))
                .then(() => alert("Link copied!"))
                .catch(err => console.error("Copy failed", err));
        });
    }

});