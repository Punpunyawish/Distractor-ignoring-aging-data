import Link from "next/link";

export default function EndOfExperiment() {
  return (
    <>
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 py-8 px-4">
        <div className="w-full max-w-2xl p-6 rounded-lg shadow-md bg-white border">
          <h1 className="text-center text-2xl font-semibold mb-4">
            จบการทดลอง
          </h1>
          <h1 className="text-center text-2xl font-semibold mb-4">
            End of Experiment
          </h1>
          <Link href="/">
            <div className="bg-pink-500 text-white text-center px-6 py-2 rounded-full text-lg font-semibold hover:bg-pink-600 transition duration-300">
              พัก 10 นาที
            </div>
          </Link>
        </div>
      </div>
    </>
  );
}
