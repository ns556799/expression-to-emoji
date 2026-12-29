# Facial expression to emoji

A browser demo that finds your face on a webcam, maps its landmarks and shows an emoji to match your expression. Everything runs on your own device: the video is never uploaded.

I built this in 2020 to learn how machine learning models work in practice and how a browser can use the computer's hardware to run them.

## How it works

Three small pre-trained neural networks run one after another on a video frame:

| Step | Model | What it does | Size |
|------|-------|--------------|------|
| 1 | Tiny Face Detector | Finds each face and draws a box around it | 193 KB |
| 2 | 68-point landmarks | Locates the jaw, eyebrows, eyes, nose and mouth | 357 KB |
| 3 | Expression classifier | Scores seven expressions: neutral, happy, sad, angry, fearful, disgusted and surprised | 329 KB |

The landmarks from step 2 are used to line the face up before step 3 scores it. The highest-scoring expression picks the emoji. The page then waits 200 ms and starts again with a new frame.

### Where the hardware comes in

Neural networks are mostly large batches of simple arithmetic, which a GPU can do in parallel. The models run on TensorFlow.js, which uses WebGL, the browser's graphics interface, to do that arithmetic on the GPU. If WebGL isn't available, it can fall back to the CPU, which is usually slower.

## Run it locally

There is nothing to install or build, but the page needs a local web server to load the models. With Python 3:

```sh
git clone https://github.com/ns556799/face-recognition.git
cd face-recognition
python3 -m http.server 8000
```

Open <http://localhost:8000>, select **Start camera** and allow camera access.

If you host it elsewhere, use HTTPS. Browsers only allow camera access on HTTPS or `localhost`.

## Limitations

- The model scores how a face looks, not how someone feels, and it can be wrong.
- If several faces are in view, all of them are outlined but the emoji follows only one.
- The video has a fixed size, so the layout doesn't fit small screens yet.

## Built with

- [face-api.js](https://github.com/justadudewhohacks/face-api.js), which provides the pre-trained models and runs them with TensorFlow.js
- Plain HTML, CSS and JavaScript
