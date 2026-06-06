<?php

namespace App\Listeners;

use App\Models\EmailLog;
use App\Models\User;
use Illuminate\Mail\Events\MessageSent;

class LogSentEmail
{
    /**
     * Handle the event.
     */
    public function handle(MessageSent $event): void
    {
        $message = $event->message;

        $to = $this->formatAddresses($message->getTo());
        $cc = $this->formatAddresses($message->getCc());
        $bcc = $this->formatAddresses($message->getBcc());
        $subject = $message->getSubject() ?? '(No Subject)';

        // Try to find the user by the first "to" address
        $toEmail = array_key_first($message->getTo() ?? []) ?: null;
        $user = $toEmail ? User::where('email', $toEmail)->first() : null;

        // Get mailable class name from headers if available
        $mailableClass = null;
        $headers = $message->getHeaders();
        if ($headers->has('X-Mailable')) {
            $mailableClass = $headers->get('X-Mailable')->getBodyAsString();
        }

        EmailLog::create([
            'user_id' => $user?->id,
            'to' => $to,
            'cc' => $cc,
            'bcc' => $bcc,
            'subject' => $subject,
            'mailable_class' => $mailableClass,
            'status' => 'sent',
        ]);
    }

    /**
     * Format address list to comma-separated string.
     */
    private function formatAddresses(?array $addresses): ?string
    {
        if (!$addresses || count($addresses) === 0) {
            return null;
        }

        $formatted = [];
        foreach ($addresses as $address) {
            if ($address instanceof \Symfony\Component\Mime\Address) {
                $formatted[] = $address->getAddress();
            } elseif (is_string($address)) {
                $formatted[] = $address;
            }
        }

        return implode(', ', $formatted) ?: null;
    }
}
