import * as THREE from 'three';
import { OrbitControls } from'three/addons/controls/OrbitControls.js';
import GUI from 'lil-gui';
import { GLTFLoader } from'three/addons/loaders/GLTFLoader.js';

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const textureLoader = new THREE.TextureLoader();
const materials = [
 new THREE.MeshBasicMaterial({
 map: textureLoader.load('skybox/right.jpg') }),
 new THREE.MeshBasicMaterial({
 map: textureLoader.load('skybox/left.jpg') }),
 new THREE.MeshBasicMaterial({
 map: textureLoader.load('skybox/top.jpg') }),
 new THREE.MeshBasicMaterial({
 map: textureLoader.load('skybox/bottom.jpg') }),
 new THREE.MeshBasicMaterial({
 map: textureLoader.load('skybox/front.jpg') }),
 new THREE.MeshBasicMaterial({
 map: textureLoader.load('skybox/back.jpg') }),
]
const geometry = new THREE.BoxGeometry(2, 2, 2);
const cube = new THREE.Mesh(geometry, materials);
cube.position.y = 1;
scene.add(cube);

const planeGeometry = new THREE.PlaneGeometry(10, 10); 
const planeMaterial = new THREE.MeshPhongMaterial({ color: 0xcccccc, side: THREE.DoubleSide });
const plane = new THREE.Mesh(planeGeometry, planeMaterial); 
plane.rotation.x = -Math.PI / 2; 
plane.position.y = -0.5; 
scene.add(plane);

const sphereGeo = new THREE.SphereGeometry(1, 32, 16);
const spmaterial = new THREE.MeshPhongMaterial({ color: 0x00ff00 });
const oo = new THREE.Mesh(sphereGeo, spmaterial);
oo.position.x = 2;
oo.position.y = 2;
oo.position.z = 2;
scene.add(oo)

const torusGeo = new THREE.TorusGeometry(1, 0.4, 16,100);
const ttmaterial = new THREE.MeshPhongMaterial( { color: 0xFFFFFF });
const tt = new THREE.Mesh(torusGeo,ttmaterial);
tt.position.x = -2;
tt.position.y = 2;
tt.position.z = -2;
scene.add(tt)

camera.position.set(0, 5, 10);

camera.lookAt(0, 0, 0);

renderer.shadowMap.enabled = true;
const light = new THREE.DirectionalLight(0xffffff, 1);
light.position.set(5, 10, 7);
light.castShadow = true;
scene.add(light);

oo.castShadow = true;
tt.castShadow = true;
plane.receiveShadow = true;

const controls = new OrbitControls(camera,renderer.domElement);

const gui = new GUI();
const positionFolder = gui.addFolder('立方体位置');
positionFolder.add(cube.position, 'x',-5, 5).name('X 轴');
positionFolder.add(cube.position, 'y',-5, 5).name('Y 轴');
const positionfolder = gui.addFolder('球体位置');
positionfolder.add(oo.position, 'x',-5, 5).name('X 轴');
positionfolder.add(oo.position, 'y',-5, 5).name('Y 轴');
const ttpositionFolder = gui.addFolder('圆环位置');
ttpositionFolder.add(tt.position, 'x',-5, 5).name('X 轴');
ttpositionFolder.add(tt.position, 'y',-5, 5).name('Y 轴');
gui.add(oo, 'visible').name('显示球体');
gui.addColor(oo.material, 'color').name('球体颜色');
gui.add(light, 'intensity', 0, 2).name('光照强度');

const loader = new GLTFLoader();

loader.load(
  'shark/scene.gltf',
  (gltf) => {
    console.log('模型加载成功', gltf);
    
    const model = gltf.scene;
    model.position.set(0, 0, 0);
    model.scale.set(1, 1, 1);
    
    scene.add(model);
  },
  (xhr) => {
    console.log((xhr.loaded / xhr.total * 100) + '% 已加载');
  },
  (error) => {
    console.error('加载模型时发生错误:', error);
  }
);

// 2. 创建雨滴粒子系统
// =================================================================
const rainCount = 10000; // 定义雨滴的数量
const rainGeometry = new THREE.BufferGeometry();
const positions = new Float32Array(rainCount * 3); // 每个点3个坐标 (x, y, z)

// 在一个长方体空间内随机生成所有雨滴的初始位置
for (let i = 0; i < rainCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 80;     // x 坐标在 -40 到 40 之间
    positions[i * 3 + 1] = Math.random() * 50;         // y 坐标在 0 到 50 之间
    positions[i * 3 + 2] = (Math.random() - 0.5) * 80;     // z 坐标在 -40 到 40 之间
}

// 将位置数据设置到几何体属性中
rainGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

// 创建雨滴材质
const rainMaterial = new THREE.PointsMaterial({
    color: 0xaaaaaa,            // 雨滴颜色
    size: 0.15,                 // 雨滴大小
    transparent: true,          // 开启透明
    depthWrite: false,          // 渲染透明物体时，关闭深度写入以避免遮挡问题
    blending: THREE.AdditiveBlending, // 混合模式，可以产生一些发光感
});

// 创建最终的Points对象
const rain = new THREE.Points(rainGeometry, rainMaterial);
scene.add(rain);

const rainSpeed = 0.3; // 定义雨滴下落速度

const animate = () => {
    // --- 核心动画逻辑 ---
    // 获取雨滴位置的数组引用
    const positions = rain.geometry.attributes.position.array;

    // 循环遍历每一个雨滴
    for (let i = 0; i < rainCount; i++) {
        // 将每个雨滴的y坐标减去速度值，模拟下落
        positions[i * 3 + 1] -= rainSpeed;

        // 判断雨滴是否落到地面以下
        if (positions[i * 3 + 1] < -10) {
            // 如果是，则将它重新“传送”回顶部，实现循环下雨
            positions[i * 3 + 1] = 50;
        }
    }
            
    // 关键！通知Three.js更新顶点位置
    // 如果没有这行代码，位置的改变将不会在下一帧生效
    rain.geometry.attributes.position.needsUpdate = true;
    // --- 核心动画逻辑结束 ---}
    cube.rotation.x += 0.01;
    cube.rotation.y += 0.01;
    tt.rotation.x += 0.01;
    oo.rotation.z += 0.01
    controls.update();
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
          }


window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
