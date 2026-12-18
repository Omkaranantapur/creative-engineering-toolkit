import { BloomEffect, EffectComposer, EffectPass, RenderPass } from 'postprocessing';

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new EffectPass(camera, new BloomEffect()));
// call composer.render() inside your animation loop instead of renderer.render()
