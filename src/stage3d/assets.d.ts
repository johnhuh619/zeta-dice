/** esbuild가 소리 파일을 바이트 배열로 묶어 넣습니다(scripts/build.mjs의 loader 설정). */
declare module '*.ogg' {
  const bytes: Uint8Array;
  export default bytes;
}
