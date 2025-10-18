import { OnInit } from '@angular/core';
import { ChangeDetectorRef, Component } from '@angular/core';
import { Users, User } from '../services/usersService/users';
// import { Users } from "../services/usersService/users";
import { NgFor } from '@angular/common';

@Component({
  selector: 'app-sidebar',
  imports: [NgFor],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css'
})

export class Sidebar implements OnInit {
  users: User[] = [];

  constructor(private usersService: Users, private cd: ChangeDetectorRef) { }

  getAllUsers() {
    this.usersService.getAllusers().subscribe(
      (res: any) => {
        if (!res) {
          console.log('No users found');
          return;
        }
        this.users = res
        this.cd.detectChanges();
        this.users.map((user) => {
          let temp = user.filepath.split("/")
          user.filepath = "app-uploads/" + temp[temp.length - 1]
        })
        console.log('Users are:', this.users);
      },
      (err) => {
        console.error('Error getting users:', err);
      }
    );
  }

  ngOnInit(): void {
    this.getAllUsers();
  }
}
