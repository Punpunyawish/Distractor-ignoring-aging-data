import DemographicForm from "@/components/Form/DemographicForm";

export default function Demographics() {
  return (
    <>
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 py-8 px-4">
        <div className="w-full max-w-2xl p-6 rounded-lg shadow-md bg-white border text-center">
          <h1 className="text-4xl font-bold mb-6">Visual Search Experiment</h1>
          <div className="w-24 h-1 bg-pink-500 mx-auto mb-6"></div>
          <h2 className="text-2xl font-semibold mb-4">CCCN Lab</h2>
          <h3 className="text-xl mb-4">
            Faculty of Medicine, Chulalongkorn University
          </h3>
          <DemographicForm />
        </div>
      </div>
    </>
  );
}
