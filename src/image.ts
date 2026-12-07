/**
 * The image component of Exponential for React Native: an image alias as React Native's `Image` (or expo-image's),
 * which comes from your app, so this package imports no React Native itself:
 *
 *   import { Image } from 'react-native';
 *   const ExpImage = createNativeImage({ Image, siteUrl: 'https://www.example.com' });
 *   <ExpImage image={article.image} alias="medium" srcSetAliases={['small', 'medium', 'large']} />
 */

import { createElement, type ComponentType, type ReactNode } from 'react';
import { imageSource, type ImageVariations } from './native.js';
import type { NativeStyle } from './richtext.js';

/**
 * One entry of the `source` of React Native's `Image`: an absolute address and the size of that image.
 *
 * @example
 * ```ts
 * import type { NativeImageSource } from '@exponentialcms/expo';
 *
 * const source: NativeImageSource = { uri: 'https://www.example.com/var/site/storage/images/a.jpg', width: 600, height: 400 };
 * ```
 */
export interface NativeImageSource {
  uri: string;
  width?: number;
  height?: number;
}

/**
 * The `resizeMode` values of React Native's `Image`.
 *
 * @example
 * ```ts
 * import type { NativeResizeMode } from '@exponentialcms/expo';
 *
 * const mode: NativeResizeMode = 'cover';
 * ```
 */
export type NativeResizeMode = 'cover' | 'contain' | 'stretch' | 'repeat' | 'center';

/**
 * What {@link createNativeImage} passes to your `Image`: `source` (one entry, or a list of aliases for React Native
 * to choose the best fitting one from, its form of `srcset`), `style` with the size, `alt` and the accessibility
 * props. React Native's `Image` and expo-image's `Image` take these as they are.
 *
 * @example
 * ```ts
 * import type { NativeImageComponentProps } from '@exponentialcms/expo';
 *
 * const props: NativeImageComponentProps = {
 *   source: [{ uri: 'https://www.example.com/s.jpg', width: 300, height: 200 }],
 *   style: { width: 300, height: 200 },
 *   alt: 'Harbour',
 *   accessible: true,
 *   accessibilityLabel: 'Harbour',
 * };
 * ```
 */
export interface NativeImageComponentProps {
  /** This package passes one source or a list; a number (a bundled asset of `require()`) is in the type so React
   * Native's `Image` fits as it is. */
  source: NativeImageSource | NativeImageSource[] | number;
  style?: NativeStyle | undefined;
  alt?: string | undefined;
  accessible?: boolean | undefined;
  accessibilityLabel?: string | undefined;
  resizeMode?: NativeResizeMode | undefined;
  testID?: string | undefined;
}

/**
 * The options of {@link createNativeImage}: your `Image` component and the address of the site, which an app needs to
 * turn the paths of the site (`/var/...`) into absolute addresses.
 *
 * @example
 * ```ts
 * import { Image } from 'react-native';
 * import type { NativeImageOptions } from '@exponentialcms/expo';
 *
 * const options: NativeImageOptions = { Image, siteUrl: 'https://www.example.com' };
 * ```
 */
export interface NativeImageOptions {
  /** react-native's Image, expo-image's Image, or yours. */
  Image: ComponentType<NativeImageComponentProps>;
  /** The site address, put in front of the paths of the site. Without it, only absolute `http(s):` addresses render. */
  siteUrl?: string;
}

/**
 * The props of the component {@link createNativeImage} returns.
 *
 * @example
 * ```ts
 * import type { NativeExpImageProps } from '@exponentialcms/expo';
 *
 * const props: NativeExpImageProps = {
 *   image: { alt: 'Harbour', variations: [{ alias: 'small', url: '/s.jpg', width: 300, height: 200 }] },
 *   alias: 'small',
 *   srcSetAliases: ['small'],
 *   style: { width: '100%' },
 *   alt: 'Photo',
 * };
 * ```
 */
export interface NativeExpImageProps {
  /** The `Image` value of the query (`alt`, `variations { alias url width height }`), or nothing. */
  image: ImageVariations | null | undefined;
  /** The alias to show; its width and height size the image. */
  alias: string;
  /** More aliases React Native may choose from by the size the image is laid out at (its form of `srcset`). */
  srcSetAliases?: string[];
  /**
   * Your style. Without it the image is as large as the alias (`width`, `height`); with it, your style is used and
   * the alias adds only its `aspectRatio`, so `{ width: '100%' }` keeps the proportions.
   */
  style?: NativeStyle;
  /** Alternative text when the image has none (default ''; an empty text marks the image as decorative). */
  alt?: string;
  resizeMode?: NativeResizeMode;
  testID?: string;
}

/**
 * Makes the image component of an app: an image alias as your `Image`, with `source` (an absolute address, its width
 * and height), the size of the alias as `style` (React Native does not size network images on its own), a list of
 * sources of the `srcSetAliases` for React Native to choose from by the laid-out size, and `alt` with the
 * accessibility label. It renders nothing when the alias was not asked for, its address is not `http:`/`https:` or a
 * path of the site (`javascript:`, `data:`, `//host` are refused), or a path comes without `siteUrl`.
 *
 * React Native has no `loading="lazy"`: an image loads when it is mounted, so long lists lazy-load by virtualizing
 * (`FlatList`). The width and height of an alias are used only as positive integers; a `srcSetAliases` entry
 * without a width is left out.
 *
 * @param options - Your `Image` and the site address.
 * @returns The component.
 *
 * @example
 * ```ts
 * import { createElement } from 'react';
 * import { Image } from 'react-native';
 * import { createNativeImage, type ImageVariations } from '@exponentialcms/expo';
 *
 * const ExpImage = createNativeImage({ Image, siteUrl: 'https://www.example.com' });
 *
 * declare const image: ImageVariations; // image { alt variations(aliases: ["small", "large"]) { alias url width height } }
 * const element = createElement(ExpImage, { image, alias: 'small', srcSetAliases: ['small', 'large'], style: { width: '100%' } });
 * ```
 */
export function createNativeImage(options: NativeImageOptions): (props: NativeExpImageProps) => ReactNode {
  const { Image, siteUrl } = options;
  return function ExpImage(props: NativeExpImageProps): ReactNode {
    const main: NativeImageSource | null = imageSource(props.image, props.alias, siteUrl);
    if (main === null) {
      return null;
    }
    const sources: NativeImageSource[] = [];
    for (const alias of props.srcSetAliases ?? []) {
      const entry = imageSource(props.image, alias, siteUrl);
      if (entry !== null && entry.width !== undefined && !sources.some((s) => s.uri === entry.uri)) sources.push(entry);
    }
    if (sources.length > 0 && !sources.some((s) => s.uri === main.uri)) sources.push(main);
    let style: NativeStyle | undefined;
    if (props.style) {
      style = main.width !== undefined && main.height !== undefined ? { aspectRatio: main.width / main.height, ...props.style } : props.style;
    } else if (main.width !== undefined && main.height !== undefined) {
      style = { width: main.width, height: main.height };
    }
    // an empty alt from the server counts as none: the alt prop, then '' (decorative)
    const alt = props.image?.alt || props.alt || '';
    const imageProps: NativeImageComponentProps = {
      source: sources.length > 1 ? sources : main,
      alt,
      accessible: alt !== '',
      accessibilityLabel: alt === '' ? undefined : alt,
    };
    if (style !== undefined) imageProps.style = style;
    if (props.resizeMode !== undefined) imageProps.resizeMode = props.resizeMode;
    if (props.testID !== undefined) imageProps.testID = props.testID;
    return createElement(Image, imageProps);
  };
}

