const video = document.getElementById("video")
const emojiContainer = document.getElementById("emojiContainer")
const startButton = document.getElementById("startButton")
const statusText = document.getElementById("status")

const emojis = {
	neutral: "😐",
	happy: "😀",
	sad: "😥",
	angry: "😡",
	fearful: "😧",
	disgusted: "🥴",
	surprised: "😲"
}

startButton.addEventListener("click", async () => {
	startButton.disabled = true
	statusText.textContent = "Loading models…"
	try {
		await Promise.all([
			faceapi.nets.tinyFaceDetector.loadFromUri("./models"),
			faceapi.nets.faceLandmark68Net.loadFromUri("./models"),
			faceapi.nets.faceExpressionNet.loadFromUri("./models")
		])
		video.srcObject = await navigator.mediaDevices.getUserMedia({ video: true })
		startButton.hidden = true
		statusText.textContent = ""
	} catch (err) {
		console.error(err)
		statusText.textContent = err.name === "NotAllowedError"
			? "Camera access was blocked. Allow it and try again."
			: "Couldn't start the demo. Check your camera and connection."
		startButton.disabled = false
	}
})

video.addEventListener("play", () => {
	const canvas = faceapi.createCanvasFromMedia(video)
	document.body.append(canvas)
	const displaySize = { width: video.width, height: video.height }
	faceapi.matchDimensions(canvas, displaySize)

	async function detect() {
		const detections = await faceapi
			.detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
			.withFaceLandmarks()
			.withFaceExpressions()
		const resizedDetections = faceapi.resizeResults(detections, displaySize)
		canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height)
		faceapi.draw.drawDetections(canvas, resizedDetections)
		faceapi.draw.drawFaceLandmarks(canvas, resizedDetections)

		if (detections.length === 0) {
			emojiContainer.textContent = ""
			statusText.textContent = "No face found"
		} else {
			const scores = detections[0].expressions
			const expression = Object.keys(emojis).reduce((a, b) => scores[a] > scores[b] ? a : b)
			emojiContainer.textContent = emojis[expression]
			statusText.textContent = ""
		}
		setTimeout(detect, 200)
	}
	detect()
}, { once: true })
