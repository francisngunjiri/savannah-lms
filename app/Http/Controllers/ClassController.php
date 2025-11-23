<?php

namespace App\Http\Controllers;

use App\Models\ClassModel;
use App\Models\School;
use Illuminate\Http\Request;

/**
 * ClassController
 * Manages class operations across different curriculum types
 */
class ClassController extends Controller
{
    /**
     * Create a new class.
     */
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:100',
            'curriculum' => 'required|in:cbc,igcse,uni',
            'stream' => 'nullable|string|max:10',
            'grade_level' => 'required|integer|min:1|max:13',
            'school_id' => 'required|exists:schools,id',
        ]);

        $class = ClassModel::create($request->all());

        return response()->json([
            'status' => 'success',
            'message' => 'Class created successfully',
            'data' => $class,
        ], 201);
    }

    /**
     * Get all classes for a school.
     */
    public function getBySchool($schoolId)
    {
        $classes = ClassModel::where('school_id', $schoolId)
            ->orderBy('grade_level')
            ->get();

        return response()->json([
            'status' => 'success',
            'data' => $classes,
        ]);
    }

    /**
     * Get class details with students and assessments.
     */
    public function show($classId)
    {
        $class = ClassModel::with(['students', 'assessments', 'school'])
            ->findOrFail($classId);

        return response()->json([
            'status' => 'success',
            'data' => $class,
        ]);
    }

    /**
     * Update class details.
     */
    public function update(Request $request, $classId)
    {
        $class = ClassModel::findOrFail($classId);

        $request->validate([
            'name' => 'sometimes|string|max:100',
            'curriculum' => 'sometimes|in:cbc,igcse,uni',
            'stream' => 'nullable|string|max:10',
            'grade_level' => 'sometimes|integer|min:1|max:13',
        ]);

        $class->update($request->all());

        return response()->json([
            'status' => 'success',
            'message' => 'Class updated successfully',
            'data' => $class,
        ]);
    }
}
