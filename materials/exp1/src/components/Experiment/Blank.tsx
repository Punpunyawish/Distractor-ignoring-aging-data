// Fn. show blank for mask

import ImageLoader from "./ImageLoader";

export default function Blank() {
  return (
    <>
      <ImageLoader />
      <div className="w-screen h-screen pt-12">
        <div className="mx-auto container relative">
          <div className="box flex items-center justify-center">
            <p className="text-6xl text-gray-500">+</p>
          </div>
        </div>
      </div>
    </>
  );
}
