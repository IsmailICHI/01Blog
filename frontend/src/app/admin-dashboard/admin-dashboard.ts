import { Component } from '@angular/core';
import { HomePage } from "../home-page/home-page";
import { NgForm } from '@angular/forms';
import { CommonModule } from '@angular/common';
interface User {
  id: number;
  name: string;
  status: string;
}

interface Post {
  id: number;
  title: string;
}

interface Report {
  id: number;
  reason: string;
}

@Component({
  selector: 'app-admin-dashboard',
  imports: [HomePage,CommonModule],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css'
})


export class AdminDashboard {
  users: User[] = [
    { id: 1, name: 'Alice', status: 'active' },
    { id: 2, name: 'Bob', status: 'active' },
    { id: 3, name: 'Charlie', status: 'banned' }
  ];

  posts: Post[] = [
    { id: 1, title: 'Angular Tips' },
    { id: 2, title: 'How to use TypeScript' },
    { id: 3, title: 'Admin Dashboard Ideas' }
  ];

  reports: Report[] = [
    { id: 1, reason: 'Spam' },
    { id: 2, reason: 'Offensive content' },
    { id: 3, reason: 'Other' }
  ];

  banUser(user: User) {
    user.status = 'banned';
    alert(`${user.name} has been banned!`);
  }

  deleteUser(user: User) {
    this.users = this.users.filter(u => u.id !== user.id);
    alert(`${user.name} has been deleted!`);
  }

  deleteReport(report: Report) {
    this.reports = this.reports.filter(r => r.id !== report.id);
    alert(`Report #${report.id} deleted`);
  }

}
