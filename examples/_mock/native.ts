/**
 * Stand-ins of React Native's Text, View and Image for the examples: host elements that react-test-renderer shows by
 * name, so an example can render what the package builds and inspect it without a phone or a simulator. In an app,
 * import Text, View and Image from 'react-native' instead.
 */
import { createElement, type ReactElement, type ReactNode } from 'react';
import TestRenderer, { act } from 'react-test-renderer';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

export type Style = Record<string, unknown> | undefined;

export const Text = (props: { style?: Style; onPress?: (() => void) | undefined; accessibilityRole?: string | undefined; children?: ReactNode }) =>
  createElement('Text', props, props.children);
export const View = (props: { style?: Style; children?: ReactNode }) => createElement('View', props, props.children);
export const Image = (props: { source: { uri: string; width?: number; height?: number }; accessibilityLabel?: string }) => createElement('Image', props);

/** Renders an element and returns the renderer (unmount it when done). */
export async function render(element: ReactElement): Promise<TestRenderer.ReactTestRenderer> {
  let renderer: TestRenderer.ReactTestRenderer | undefined;
  await act(async () => {
    renderer = TestRenderer.create(element);
  });
  if (!renderer) throw new Error('nothing rendered');
  return renderer;
}

/** Every host element of a type ('Text', 'View', 'Image') with its props. */
export function hosts(renderer: TestRenderer.ReactTestRenderer, type: string): TestRenderer.ReactTestInstance[] {
  return renderer.root.findAll((node) => node.type === type);
}

/** The visible text of a rendered tree, in order. */
export function textOf(renderer: TestRenderer.ReactTestRenderer): string {
  const walk = (node: TestRenderer.ReactTestRendererNode | TestRenderer.ReactTestRendererNode[] | null): string =>
    node === null ? '' : Array.isArray(node) ? node.map(walk).join('') : typeof node === 'string' ? node : walk(node.children ?? null);
  return walk(renderer.toJSON());
}

/** Presses a pressable Text (a link). */
export async function press(instance: TestRenderer.ReactTestInstance): Promise<void> {
  await act(async () => {
    (instance.props['onPress'] as () => void)();
  });
}

export async function unmount(renderer: TestRenderer.ReactTestRenderer): Promise<void> {
  await act(async () => renderer.unmount());
}
