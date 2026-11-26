const images = [
    "/static/MEDIA/g1.svg",
    "/static/MEDIA/g2.svg",
    "/static/MEDIA/g3.svg"
];

const mainImage = document.getElementById("carousel-image");

if (!mainImage) throw new Error("Elementul nu exista");

let currentIndex = 0;

function showNextImage() {
    currentIndex = (currentIndex + 1) % images.length;
    mainImage.src = images[currentIndex];
}

setInterval(showNextImage, 3000);

