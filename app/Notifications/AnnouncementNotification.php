<?php

namespace App\Notifications;

use App\Models\Announcement;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class AnnouncementNotification extends Notification implements ShouldBroadcast
{
    use Queueable;

    public function __construct(
        public Announcement $announcement,
    ) {}

    public function via(object $notifiable): array
    {
        $channels = ['database', 'broadcast'];

        // Send email if user preference allows and announcement is high/urgent
        $prefs = $notifiable->notification_preferences ?? [];
        if (($prefs['email_announcements'] ?? false) && in_array($this->announcement->priority, ['high', 'urgent'])) {
            $channels[] = 'mail';
        }

        return $channels;
    }

    public function toArray(object $notifiable): array
    {
        return [
            'title' => $this->announcement->title,
            'body' => str()->limit($this->announcement->body, 120),
            'type' => 'announcement',
            'priority' => $this->announcement->priority,
            'announcement_id' => $this->announcement->id,
            'action_url' => '/announcements/' . $this->announcement->id,
            'action_label' => 'Read Announcement',
        ];
    }

    public function toBroadcast(object $notifiable): BroadcastMessage
    {
        return new BroadcastMessage([
            'title' => $this->announcement->title,
            'body' => str()->limit($this->announcement->body, 120),
            'type' => 'announcement',
            'priority' => $this->announcement->priority,
            'announcement_id' => $this->announcement->id,
            'action_url' => '/announcements/' . $this->announcement->id,
            'action_label' => 'Read Announcement',
        ]);
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('📢 ' . $this->announcement->title)
            ->greeting('New Announcement')
            ->line($this->announcement->body)
            ->action('Read Announcement', url('/announcements/' . $this->announcement->id))
            ->line('Thank you.');
    }
}
