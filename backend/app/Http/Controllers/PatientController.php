<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PatientController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json($request->user()->patients()->get());
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'age' => ['nullable', 'integer', 'min:0', 'max:130'],
            'phone' => ['nullable', 'string', 'max:32'],
            'user_id' => ['prohibited'],
        ]);

        return response()->json($request->user()->patients()->create($data), 201);
    }

    public function show(Request $request, string $patient): JsonResponse
    {
        return response()->json($request->user()->patients()->findOrFail($patient));
    }

    public function update(Request $request, string $patient): JsonResponse
    {
        $patient = $request->user()->patients()->findOrFail($patient);
        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'age' => ['sometimes', 'nullable', 'integer', 'min:0', 'max:130'],
            'phone' => ['sometimes', 'nullable', 'string', 'max:32'],
            'user_id' => ['prohibited'],
        ]);
        $patient->update($data);

        return response()->json($patient);
    }

    public function destroy(Request $request, string $patient): JsonResponse
    {
        $request->user()->patients()->findOrFail($patient)->delete();

        return response()->json(null, 204);
    }
}
