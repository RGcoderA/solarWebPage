const container = document.getElementById('solar-system-container');
const planetName = document.getElementById('planet-name');
const planetDetails = document.getElementById('planet-details');

// Scene and Camera
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 100, 0); // Position the camera above the solar system
camera.rotation.x = -Math.PI / 2; // Rotate the camera to look down

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight); // Full screen
renderer.setPixelRatio(window.devicePixelRatio); // Ensure high definition rendering
container.appendChild(renderer.domElement);

// Raycaster for detecting mouse hover
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

// Function to create a planet
function createPlanet(name, size, color, distance) {
    const geometry = new THREE.SphereGeometry(size, 64, 64); // Increase segments for higher detail
    const material = new THREE.MeshPhongMaterial({ color }); // Use Phong material for better lighting
    const planet = new THREE.Mesh(geometry, material);
    planet.position.x = distance;
    planet.name = name; // Assign the name to the mesh for identification
    scene.add(planet);

    const sprite = makeTextSprite(name);
    sprite.position.set(planet.position.x, planet.position.y + size + 1, planet.position.z);
    scene.add(sprite);

    return planet;
}

// Function to create a text sprite
function makeTextSprite(message) {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    context.font = 'Bold 24px Arial';
    context.fillStyle = 'rgba(255, 255, 255, 1.0)';
    context.fillText(message, 0, 24);

    const texture = new THREE.Texture(canvas);
    texture.needsUpdate = true;

    const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
    const sprite = new THREE.Sprite(spriteMaterial);
    return sprite;
}

// Function to create an orbital ring
function createOrbit(distance, name, details) {
    const curve = new THREE.EllipseCurve(
        0,  0,            // ax, aY
        distance, distance,           // xRadius, yRadius
        0,  2 * Math.PI,  // aStartAngle, aEndAngle
        false,            // aClockwise
        0                 // aRotation
    );

    const points = curve.getPoints(100); // Increase points for smoother orbit
    const geometry = new THREE.BufferGeometry().setFromPoints(points);

    const material = new THREE.LineBasicMaterial({ color: 0xffffff });

    // Create the final object to add to the scene
    const ellipse = new THREE.Line(geometry, material);
    ellipse.rotation.x = Math.PI / 2; // Rotate to lie flat
    ellipse.name = name; // Assign the name to the ellipse for identification
    ellipse.details = details; // Assign details to the ellipse for hover info
    scene.add(ellipse);
}

// Create Sun
createPlanet('Sun', 5, 0xffff00, 0);

// Create planets and orbits
const planets = [
    { name: 'Mercury', size: 0.5, color: 0xaaaaaa, distance: 8, details: 'Mercury is the smallest planet in the Solar System and the closest to the Sun.' },
    { name: 'Venus', size: 0.9, color: 0xffcc00, distance: 12, details: 'Venus is the second planet from the Sun and has a very thick atmosphere.' },
    { name: 'Earth', size: 1, color: 0x0000ff, distance: 16, details: 'Earth is the third planet from the Sun and the only astronomical object known to harbor life.' },
    { name: 'Mars', size: 0.6, color: 0xff0000, distance: 20, details: 'Mars is the fourth planet from the Sun and is often called the "Red Planet".' },
    { name: 'Jupiter', size: 2, color: 0xff8800, distance: 28, details: 'Jupiter is the largest planet in the Solar System and has a Great Red Spot.' },
    { name: 'Saturn', size: 1.8, color: 0xffee00, distance: 36, details: 'Saturn is the sixth planet from the Sun and is known for its prominent ring system.' },
    { name: 'Uranus', size: 1.5, color: 0x00ffff, distance: 44, details: 'Uranus is the seventh planet from the Sun and has a unique sideways rotation.' },
    { name: 'Neptune', size: 1.4, color: 0x0000ff, distance: 52, details: 'Neptune is the eighth and farthest-known planet from the Sun in the Solar System.' }
];

const planetMeshes = planets.map(planet => {
    createOrbit(planet.distance, planet.name, planet.details);
    return createPlanet(planet.name, planet.size, planet.color, planet.distance);
});

// Add ambient light for overall scene illumination
const ambientLight = new THREE.AmbientLight(0x404040); // Soft white light
scene.add(ambientLight);

// Add a directional light for more defined shadows and highlights
const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(1, 1, 1).normalize();
scene.add(directionalLight);

// Handle mouse move event
function onMouseMove(event) {
    // Calculate mouse position in normalized device coordinates
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    // Update the raycaster with the camera and mouse position
    raycaster.setFromCamera(mouse, camera);

    // Calculate objects intersecting the raycaster
    const intersects = raycaster.intersectObjects(scene.children, true);
    if (intersects.length > 0) {
        const intersectedObject = intersects[0].object;
        if (intersectedObject instanceof THREE.Line) {
            planetName.innerText = intersectedObject.name;
            planetDetails.innerText = intersectedObject.details;
        } else {
            planetName.innerText = "Hover over a planet's orbit to see its info";
            planetDetails.innerText = "";
        }
    } else {
        planetName.innerText = "Hover over a planet's orbit to see its info";
        planetDetails.innerText = "";
    }
}

window.addEventListener('mousemove', onMouseMove, false);

// Resize function
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

window.addEventListener('resize', onWindowResize, false);

// Animation loop
function animate() {
    requestAnimationFrame(animate);

    // Rotate planets around the sun
    const time = Date.now() * 0.0001;
    planetMeshes.forEach((planet, index) => {
        const distance = planets[index].distance;
        planet.position.x = distance * Math.cos(time * (index + 1));
        planet.position.z = distance * Math.sin(time * (index + 1));
    });

    renderer.render(scene, camera);
}
animate();
