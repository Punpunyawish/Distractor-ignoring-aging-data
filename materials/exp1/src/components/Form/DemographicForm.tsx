"use client";

import { useFormState } from "react-dom";
import { createParticipant } from "@/app/utils/action";
import { FormEvent, useEffect, useState } from "react";

const initialState = {
  message: "",
  status: 0,
};

export default function DemographicForm() {
  const [state, formAction] = useFormState(createParticipant, initialState);

  return (
    <>
      {/* {state.message && <div>{state.message}</div>} */}
      <div className="border border-pink-500 p-4 rounded-lg bg-pink-50">
        <form action={formAction} className="space-y-4">
          <label
            htmlFor="participantNumber"
            className="block font-medium"
          >
            Participant Data
          </label>
          <input
            type="text"
            name="participantNumber"
            className="border border-gray-300 p-2 rounded w-full"
            placeholder="Participant Number"
            required
          />
          <input
            type="text"
            name="participantGroup"
            className="border border-gray-300 p-2 rounded w-full"
            placeholder="Participant Group"
            required
          />
          <input
            type="text"
            name="reactionTime"
            className="border border-gray-300 p-2 rounded w-full"
            placeholder="Reaction Time"
            required
          />
          <button
            type="submit"
            className="bg-pink-500 text-white p-2 rounded hover:bg-pink-600"
          >
            Submit
          </button>
        </form>
      </div>
    </>
  );
}
