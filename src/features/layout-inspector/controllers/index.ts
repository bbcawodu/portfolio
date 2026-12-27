export {
  applyDisplayLayoutAttributes,
  bindContainerDisplayMatrix,
  type DisplayMatrixController,
  type DisplayMatrixOptions,
} from './bindDisplayMatrix.ts';
export { bindLayoutInspector } from './bindLayoutInspector.ts';
export { measureContainer } from './displayMatrixDom.ts';
export {
  runContinuousContainmentSweep,
  syncInspectorLeaksReadout,
  syncInspectorUi,
} from './layoutInspectorSync.ts';
