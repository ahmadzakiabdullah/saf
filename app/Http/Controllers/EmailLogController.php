<?php

namespace App\Http\Controllers;

use App\Models\EmailLog;
use Illuminate\Http\Request;
use Inertia\Inertia;

class EmailLogController extends Controller
{
    /**
     * Display a listing of email logs.
     */
    public function index(Request $request)
    {
        $query = EmailLog::with('user:id,name,email')
            ->search($request->get('search'))
            ->latest();

        // Filter by status
        if ($request->get('status') === 'sent') {
            $query->sent();
        } elseif ($request->get('status') === 'failed') {
            $query->failed();
        }

        $logs = $query->paginate(20)->through(fn ($log) => [
            'id' => $log->id,
            'to' => $log->to,
            'cc' => $log->cc,
            'bcc' => $log->bcc,
            'subject' => $log->subject,
            'mailable_class' => $log->mailable_class
                ? class_basename($log->mailable_class)
                : null,
            'status' => $log->status,
            'error_message' => $log->error_message,
            'user' => $log->user ? [
                'id' => $log->user->id,
                'name' => $log->user->name,
                'email' => $log->user->email,
            ] : null,
            'created_at' => $log->created_at->toISOString(),
            'time_ago' => $log->created_at->diffForHumans(),
        ]);

        $stats = [
            'total' => EmailLog::count(),
            'sent' => EmailLog::sent()->count(),
            'failed' => EmailLog::failed()->count(),
            'today' => EmailLog::whereDate('created_at', today())->count(),
        ];

        return Inertia::render('EmailLogs/Index', [
            'logs' => $logs,
            'filters' => [
                'search' => $request->get('search', ''),
                'status' => $request->get('status', 'all'),
            ],
            'stats' => $stats,
        ]);
    }

    /**
     * Delete old email logs (bulk cleanup).
     */
    public function cleanup(Request $request)
    {
        $validated = $request->validate([
            'days' => 'required|integer|min:1|max:365',
        ]);

        $deleted = EmailLog::where('created_at', '<', now()->subDays($validated['days']))->delete();

        return back()->with('success', "Deleted {$deleted} email log(s) older than {$validated['days']} days.");
    }
}
