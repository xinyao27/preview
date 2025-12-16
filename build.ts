import tailwind from "bun-plugin-tailwind";

await Bun.build({
  plugins: [tailwind],
  entrypoints: ["./src/index.ts"],
  target: "bun",
  minify: false,
  compile: {
    outfile: "./dist/preview",
  },
});
