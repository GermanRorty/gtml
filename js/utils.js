export function handleTopScroller() {
	const scrollToTopButton = document.getElementById("scroller-resetter").querySelector("a");

	if (scrollToTopButton) {

		const chargingClass = "charging-to-top";
		const restingClass = "kettlebell-resting";

		const empezar = () => scrollToTopButton.classList.add(chargingClass);
		const cancelar = () => scrollToTopButton.classList.remove(chargingClass);

		scrollToTopButton.addEventListener("pointerdown", () => {
			empezar();
		});

		scrollToTopButton.addEventListener("pointerup", () => {
			cancelar();
		});

		scrollToTopButton.addEventListener("pointercancel", () => {
			cancelar();
		});

		scrollToTopButton.addEventListener("pointerout", () => {
			cancelar();
		});

		scrollToTopButton.addEventListener("animationend", () => {
			window.scrollTo({
				top: 0,
				behavior: "smooth",
			});
		});
	}
}
