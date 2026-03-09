document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("brandForm");
    const submitBtn = document.getElementById("submitBtn");
    const btnText = submitBtn.querySelector(".btn-text");
    const btnLoading = submitBtn.querySelector(".btn-loading");
    const resultsSection = document.getElementById("resultsSection");
    const voiceMeta = document.getElementById("voiceMeta");
    const voiceBullets = document.getElementById("voiceBullets");
    const tweetsGrid = document.getElementById("tweetsGrid");
    const errorBanner = document.getElementById("errorBanner");
    const errorText = document.getElementById("errorText");
    const copyAllBtn = document.getElementById("copyAllBtn");
    const objectiveInput = document.getElementById("campaign_objective");

    document.querySelectorAll(".chip").forEach(function (chip) {
        chip.addEventListener("click", function () {
            document.querySelectorAll(".chip").forEach(function (c) {
                c.classList.remove("active");
            });
            chip.classList.add("active");
            objectiveInput.value = chip.dataset.value;
        });
    });

    form.addEventListener("submit", function (e) {
        e.preventDefault();
        hideError();

        var formData = {
            brand_name: document.getElementById("brand_name").value,
            industry: document.getElementById("industry").value,
            campaign_objective: objectiveInput.value,
            about_products: document.getElementById("about_products").value
        };

        setLoading(true);

        fetch("/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(formData)
        })
            .then(function (res) {
                return res.json().then(function (data) {
                    return { ok: res.ok, data: data };
                });
            })
            .then(function (result) {
                setLoading(false);
                if (!result.ok) {
                    showError(result.data.error || "Something went wrong.");
                    return;
                }
                renderResults(result.data);
            })
            .catch(function (err) {
                setLoading(false);
                showError("Network error. Please check your connection and try again.");
            });
    });

    copyAllBtn.addEventListener("click", function () {
        var allTweets = [];
        document.querySelectorAll(".tweet-text").forEach(function (el) {
            allTweets.push(el.textContent);
        });
        var text = allTweets.join("\n\n---\n\n");
        navigator.clipboard.writeText(text).then(function () {
            copyAllBtn.innerHTML =
                '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg> Copied!';
            setTimeout(function () {
                copyAllBtn.innerHTML =
                    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg> Copy All';
            }, 2000);
        });
    });

    function setLoading(loading) {
        submitBtn.disabled = loading;
        btnText.style.display = loading ? "none" : "inline";
        btnLoading.style.display = loading ? "inline-flex" : "none";
    }

    function showError(msg) {
        errorText.textContent = msg;
        errorBanner.style.display = "flex";
        resultsSection.style.display = "none";
    }

    function hideError() {
        errorBanner.style.display = "none";
    }

    function renderResults(data) {
        voiceMeta.innerHTML = "";
        voiceBullets.innerHTML = "";
        tweetsGrid.innerHTML = "";

        var voice = data.brand_voice;

        if (voice.tone) {
            voiceMeta.innerHTML +=
                '<span class="voice-tag">Tone: ' + escapeHtml(voice.tone) + "</span>";
        }
        if (voice.target_audience) {
            voiceMeta.innerHTML +=
                '<span class="voice-tag">Audience: ' +
                escapeHtml(voice.target_audience) +
                "</span>";
        }
        if (voice.content_themes && voice.content_themes.length) {
            voice.content_themes.forEach(function (theme) {
                voiceMeta.innerHTML +=
                    '<span class="voice-tag">' + escapeHtml(theme) + "</span>";
            });
        }

        if (voice.brand_voice_summary && voice.brand_voice_summary.length) {
            voice.brand_voice_summary.forEach(function (bullet) {
                var li = document.createElement("li");
                li.textContent = bullet;
                voiceBullets.appendChild(li);
            });
        }

        var tweets = data.tweets || [];
        tweets.forEach(function (tweet, idx) {
            var styleClass = (tweet.style || "engaging").toLowerCase().split("/")[0].trim();
            var card = document.createElement("div");
            card.className = "tweet-card";
            card.innerHTML =
                '<div class="tweet-top">' +
                '<span class="tweet-number">Tweet ' +
                (idx + 1) +
                "</span>" +
                '<span class="tweet-style-badge ' +
                escapeHtml(styleClass) +
                '">' +
                escapeHtml(tweet.style || "engaging") +
                "</span>" +
                "</div>" +
                '<div class="tweet-text">' +
                escapeHtml(tweet.text) +
                "</div>" +
                '<div class="tweet-bottom">' +
                '<span class="tweet-chars">' +
                tweet.text.length +
                " / 280 chars</span>" +
                '<button class="btn-copy-tweet" data-tweet="' +
                escapeAttr(tweet.text) +
                '">' +
                '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>' +
                " Copy" +
                "</button>" +
                "</div>";
            tweetsGrid.appendChild(card);
        });

        document.querySelectorAll(".btn-copy-tweet").forEach(function (btn) {
            btn.addEventListener("click", function () {
                var tweetText = btn.dataset.tweet;
                navigator.clipboard.writeText(tweetText).then(function () {
                    btn.classList.add("copied");
                    btn.innerHTML =
                        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg> Copied!';
                    setTimeout(function () {
                        btn.classList.remove("copied");
                        btn.innerHTML =
                            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg> Copy';
                    }, 2000);
                });
            });
        });

        resultsSection.style.display = "block";
        resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function escapeHtml(str) {
        var div = document.createElement("div");
        div.appendChild(document.createTextNode(str));
        return div.innerHTML;
    }

    function escapeAttr(str) {
        return str
            .replace(/&/g, "&amp;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;");
    }
});
