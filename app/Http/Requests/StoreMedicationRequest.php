<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreMedicationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'patient_id' => ['required', 'integer'],
            'name' => ['required', 'string', 'max:255'],
            'dosage' => ['required', 'string', 'max:255'],
            'schedule_time' => ['required', 'date_format:H:i'],
            'instructions' => ['nullable', 'string', 'max:2000'],
            'status' => ['prohibited'],
        ];
    }
}
