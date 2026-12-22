/* ============================================================
   kid.js — ළමයින් සඳහා සතුටුදායක ශබ්ද, බටන ප්‍රතිචාර සහ තරු සැමරුම්
   පවතින ක්‍රියාකාරකම්, පිළිතුරු හෝ ඒවායේ තර්කනය වෙනස් නොකරයි.
   ============================================================ */
(function () {
	"use strict";

	var AUDIO_CTX = null;
	var SOUND_KEY = "sets_book_sound_v1";

	function isSoundEnabled() {
		try {
			var v = window.localStorage.getItem(SOUND_KEY);
			return v !== "0";
		} catch (e) {
			return true;
		}
	}

	function getAudioCtx() {
		if (!isSoundEnabled()) return null;
		var Ctx = window.AudioContext || window.webkitAudioContext;
		if (!Ctx) return null;
		if (!AUDIO_CTX) {
			try {
				AUDIO_CTX = new Ctx();
			} catch (e) {
				return null;
			}
		}
		if (AUDIO_CTX && AUDIO_CTX.state === "suspended") {
			try {
				AUDIO_CTX.resume();
			} catch (e) {}
		}
		return AUDIO_CTX;
	}

	function playTone(freq, endFreq, duration, type, volume, delay) {
		var ctx = getAudioCtx();
		if (!ctx) return;
		var now = ctx.currentTime + (delay || 0);
		var osc = ctx.createOscillator();
		var gain = ctx.createGain();
		osc.type = type || "sine";
		osc.frequency.setValueAtTime(freq, now);
		if (endFreq && endFreq !== freq) {
			osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
		}
		gain.gain.setValueAtTime(0.001, now);
		gain.gain.linearRampToValueAtTime(volume || 0.14, now + 0.012);
		gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
		osc.connect(gain);
		gain.connect(ctx.destination);
		osc.start(now);
		osc.stop(now + duration + 0.02);
	}

	function playClickSound() {
		playTone(620, 880, 0.065, "triangle", 0.14, 0);
		playTone(1040, 1220, 0.045, "sine", 0.08, 0.018);
	}

	function playTickSound() {
		playTone(500, 620, 0.035, "sine", 0.07, 0);
	}

	function playSuccessSound() {
		var notes = [523.25, 659.25, 783.99, 1046.5];
		for (var i = 0; i < notes.length; i++) {
			playTone(notes[i], notes[i] * 1.01, 0.16, "triangle", 0.13, i * 0.075);
		}
	}

	function playTryAgainSound() {
		playTone(340, 250, 0.16, "sine", 0.11, 0);
		playTone(260, 210, 0.18, "sine", 0.09, 0.12);
	}

	function notifyParent(type) {
		try {
			if (window.parent && window.parent !== window) {
				window.parent.postMessage({ source: "sets-page", event: type }, "*");
			}
		} catch (e) {}
	}

	function injectStyles() {
		if (document.getElementById("kid-runtime-style")) return;
		var style = document.createElement("style");
		style.id = "kid-runtime-style";
		style.textContent = [
			"body.kid-page { -webkit-tap-highlight-color: transparent; }",
			"body.kid-page button, body.kid-page input[type='button'], body.kid-page input[type='submit'] {",
			"  cursor: pointer;",
			"  touch-action: manipulation;",
			"  border-radius: 10px;",
			"  transition: transform 0.12s ease, box-shadow 0.12s ease, filter 0.12s ease;",
			"}",
			"body.kid-page button:active, body.kid-page input[type='button']:active {",
			"  transform: scale(0.95);",
			"}",
			"body.kid-page button:not([class]) {",
			"  background: linear-gradient(180deg, #fff9db 0%, #ffe066 100%);",
			"  border: 1.5px solid #e0a800;",
			"  color: #3d2c00;",
			"  font-weight: 700;",
			"  padding: 5px 10px;",
			"  box-shadow: 0 2px 0 #d99b00;",
			"}",
			"body.kid-page button:not([class]):hover {",
			"  filter: brightness(1.03);",
			"}",
			".kid-correct { color: #12804a !important; font-weight: bold; }",
			".kid-wrong { color: #c92a2a !important; font-weight: bold; }",
			"#kid-toast {",
			"  position: fixed; left: 50%; bottom: 14px; z-index: 9999;",
			"  transform: translate(-50%, 16px) scale(0.95); opacity: 0;",
			"  pointer-events: none; padding: 9px 16px; border-radius: 999px;",
			"  font: 700 14px/1.3 sans-serif; color: #fff;",
			"  box-shadow: 0 8px 20px rgba(0,0,0,0.22); white-space: nowrap;",
			"  transition: transform 0.25s cubic-bezier(.22,1,.36,1), opacity 0.25s ease;",
			"}",
			"#kid-toast.kid-show { opacity: 1; transform: translate(-50%, 0) scale(1); }",
			"#kid-toast.kid-good { background: linear-gradient(135deg, #16a34a, #0d9488); }",
			"#kid-toast.kid-bad { background: linear-gradient(135deg, #f97316, #ea580c); }",
			"#kid-stars {",
			"  position: fixed; inset: 0; pointer-events: none; overflow: hidden; z-index: 9998;",
			"}",
			"#kid-stars span {",
			"  position: absolute; bottom: 25%; color: #f59e0b;",
			"  text-shadow: 0 2px 6px rgba(0,0,0,0.18);",
			"  animation: kidStarFly 1.5s cubic-bezier(.2,.8,.2,1) forwards;",
			"}",
			"@keyframes kidStarFly {",
			"  0% { opacity: 0; transform: translate(0, 0) scale(0.5) rotate(0deg); }",
			"  20% { opacity: 1; }",
			"  100% { opacity: 0; transform: translate(var(--dx, 0px), -220px) scale(1.25) rotate(var(--rot, 90deg)); }",
			"}"
		].join("\n");
		(document.head || document.documentElement).appendChild(style);
	}

	function whenReady(fn) {
		if (document.readyState === "loading") {
			document.addEventListener("DOMContentLoaded", fn);
		} else {
			fn();
		}
	}

	whenReady(function () {
		injectStyles();
		var body = document.body;
		if (!body) return;
		body.classList.add("kid-page");

		var params = new URLSearchParams(window.location.search);
		if (params.get("sec") === "p") body.classList.add("kid-prob");

		/* රූප/SVG මත ක්ලික් කිරීමේදී අකුරු select වීම වැළැක්වීම */
		document.addEventListener("selectstart", function (e) {
			var t = e.target;
			if (t && t.closest && t.closest("svg")) e.preventDefault();
		}, true);

		/* පිටුව තුළ ඕනෑම බටනයක් හෝ ක්‍රියාකාරී කොටසක් ක්ලික් කළ විට ශබ්දය ලබාදීම */
		document.addEventListener("click", function (e) {
			var target = e.target;
			while (target && target !== document) {
				var tag = target.tagName ? target.tagName.toUpperCase() : "";
				var isClickable =
					tag === "BUTTON" ||
					tag === "A" ||
					tag === "SELECT" ||
					(tag === "INPUT" && /^(BUTTON|SUBMIT|RESET|CHECKBOX|RADIO)$/i.test(target.type || "")) ||
					(target.hasAttribute && (target.hasAttribute("onclick") || target.getAttribute("role") === "button"));
				if (isClickable) {
					playClickSound();
					notifyParent("button-click");
					break;
				}
				target = target.parentNode;
			}
		}, true);

		document.addEventListener("focusin", function (e) {
			var t = e.target;
			if (t && t.tagName && t.tagName.toUpperCase() === "INPUT" &&
				!/^(BUTTON|SUBMIT|RESET|HIDDEN)$/i.test(t.type || "")) {
				playTickSound();
			}
		}, true);

		/* Swipe gestures forwarded from inside page so phone swiping works everywhere */
		var touchStartX = 0;
		var touchStartY = 0;
		var touchActive = false;

		document.addEventListener("touchstart", function (e) {
			if (e.touches && e.touches.length === 1) {
				touchStartX = e.touches[0].clientX;
				touchStartY = e.touches[0].clientY;
				touchActive = true;
			} else {
				touchActive = false;
			}
		}, { passive: true });

		document.addEventListener("touchend", function (e) {
			if (!touchActive || !e.changedTouches || !e.changedTouches.length) return;
			touchActive = false;
			var dx = e.changedTouches[0].clientX - touchStartX;
			var dy = e.changedTouches[0].clientY - touchStartY;
			if (Math.abs(dx) > 58 && Math.abs(dx) > Math.abs(dy) * 1.6) {
				notifyParent(dx < 0 ? "swipe-next" : "swipe-prev");
			}
		}, { passive: true });

		/* අභ්‍යාස පිටු හඳුනා ගෙන ශීර්ෂයට වෙනස් වර්ණයක් */
		var headings = document.querySelectorAll("h2");
		for (var h = 0; h < headings.length; h++) {
			var txt = (headings[h].textContent || "").replace(/\s+/g, "");
			if (txt.indexOf("අභ") === 0) {
				body.classList.add("kid-ex-page");
			}
		}

		/* page48 වැනි feedback ඇති ප්‍රශ්න හඳුනා ගැනීම */
		var feedbackEl = document.getElementById("feedback");
		if (feedbackEl) {
			var fbObserver = new MutationObserver(function () {
				var text = (feedbackEl.textContent || "").trim();
				if (!text) return;
				if (text.indexOf("හරි") === 0 || text.indexOf("නිවැරදි") > -1) {
					playSuccessSound();
					celebrate();
					notifyParent("exercise-win");
				} else {
					playTryAgainSound();
				}
			});
			fbObserver.observe(feedbackEl, { childList: true, characterData: true, subtree: true });
		}

		var cells = Array.prototype.slice.call(
			document.querySelectorAll('[id^="cw"]')
		);
		if (!cells.length) return;

		var observer = new MutationObserver(function () {
			classifyAll();
		});

		cells.forEach(function (cell) {
			observer.observe(cell, {
				childList: true,
				characterData: true,
				subtree: true
			});
			classify(cell);
		});

		var lastSignature = "";

		function classify(cell) {
			var t = cell.textContent || "";
			var isRight = t.indexOf("\u2713") > -1 || t.indexOf("\u2714") > -1;
			var isWrong = t.indexOf("\u2717") > -1 || t.indexOf("\u00d7") > -1;
			cell.classList.toggle("kid-correct", isRight);
			cell.classList.toggle("kid-wrong", !isRight && isWrong);
		}

		function classifyAll() {
			var answered = 0;
			var correct = 0;

			cells.forEach(function (cell) {
				classify(cell);
				if (cell.classList.contains("kid-correct")) {
					answered++;
					correct++;
				} else if (cell.classList.contains("kid-wrong")) {
					answered++;
				}
			});

			if (answered < cells.length) return;

			var signature = correct + "/" + cells.length;
			if (signature === lastSignature) return;
			lastSignature = signature;

			if (correct === cells.length) {
				showToast("🌟 සියල්ලම නිවැරදියි! ඔබ හරිම දක්ෂයි!", "good");
				playSuccessSound();
				celebrate();
				notifyParent("exercise-win");
			} else if (correct === 0) {
				showToast("නැවත උත්සාහ කරන්න. ඔබට පුළුවන්!", "bad");
				playTryAgainSound();
			} else {
				showToast(
					"හරි පිළිතුරු " + correct + "කි. ඉතිරි ඒවා නැවත බලන්න.",
					"bad"
				);
				playTryAgainSound();
			}
		}

		function showToast(message, kind) {
			var toast = document.getElementById("kid-toast");
			if (!toast) {
				toast = document.createElement("div");
				toast.id = "kid-toast";
				document.body.appendChild(toast);
			}
			toast.className = "";
			toast.textContent = message;
			void toast.offsetWidth;
			toast.className = "kid-show " + (kind === "good" ? "kid-good" : "kid-bad");
			clearTimeout(showToast.timer);
			showToast.timer = setTimeout(function () {
				toast.className = "";
			}, 3200);
		}

		function celebrate() {
			var old = document.getElementById("kid-stars");
			if (old) old.remove();

			var layer = document.createElement("div");
			layer.id = "kid-stars";
			var marks = ["\u2605", "\u2726", "\u2665", "\u2605", "\u2736"];
			var colors = ["#f59e0b", "#ec4899", "#10b981", "#3b82f6", "#a855f7"];
			for (var i = 0; i < 16; i++) {
				var star = document.createElement("span");
				star.textContent = marks[i % marks.length];
				star.style.color = colors[i % colors.length];
				star.style.left = 50 + (Math.random() * 24 - 12) + "%";
				star.style.fontSize = 16 + Math.random() * 16 + "px";
				star.style.setProperty("--dx", Math.random() * 260 - 130 + "px");
				star.style.setProperty("--rot", Math.random() * 220 - 110 + "deg");
				star.style.animationDelay = Math.random() * 0.25 + "s";
				layer.appendChild(star);
			}
			document.body.appendChild(layer);
			setTimeout(function () {
				layer.remove();
			}, 1800);
		}
	});
})();
