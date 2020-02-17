const video = document.getElementById("video")
const emojiContainer = document.querySelector('#emojiContainer')

Promise.all([
	faceapi.nets.tinyFaceDetector.loadFromUri("../models"),
	faceapi.nets.faceLandmark68Net.loadFromUri("../models"),
	faceapi.nets.faceRecognitionNet.loadFromUri("../models"),
	faceapi.nets.faceExpressionNet.loadFromUri("../models")
]).then(startVideo)

function startVideo() {
	navigator.getUserMedia(
		{
			video: {}
		},
		stream => (video.srcObject = stream),
		err => console.error(err)
	)
}

video.addEventListener("play", () => {
	const canvas = faceapi.createCanvasFromMedia(video)
	document.body.append(canvas)
	const displaySize = { width: video.width, height: video.height }
	faceapi.matchDimensions(canvas, displaySize)
	setInterval(async () => {
		const detections = await faceapi
			.detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
			.withFaceLandmarks()
			.withFaceExpressions()
		const resizeDetections = faceapi.resizeResults(detections, displaySize)
		canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height)
		faceapi.draw.drawDetections(canvas, resizeDetections)
		faceapi.draw.drawFaceLandmarks(canvas, resizeDetections)
		faceapi.draw.drawFaceExpressions(canvas, resizeDetections)

		var max = Object.keys(detections[0].expressions).reduce(function(max, key) {
			return max === undefined || detections[0].expressions[key] > detections[0].expressions[max]
				? +key
				: max
		})

		const obj = detections[0].expressions
		const exp = Object.keys(obj).reduce((a, b) => obj[a] > obj[b] ? a : b);
		console.log(obj)

		switch (exp) {
			case 'neutral':
				emojiContainer.innerHTML = '😐'
				return
			case 'happy':
				emojiContainer.innerHTML = '😀'
				return
			case 'sad':
				emojiContainer.innerHTML = '😥'
				return
			case 'angry':
				emojiContainer.innerHTML = '😡 '
				return
			case 'fearful':
				emojiContainer.innerHTML = '😧 '
				return
			case 'disgusted':
				emojiContainer.innerHTML = '🥴 '
				return
			case 'surprised':
				emojiContainer.innerHTML = '😲 '
				return
		}

	}, 200)
	
})