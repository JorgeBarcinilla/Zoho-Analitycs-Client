import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import {
  ZohoOrganization,
  ZohoService,
  ZohoView,
  ZohoWorkspace,
} from '../../core/services/zoho.service';
import { ViewViewerComponent } from './view-viewer.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, ViewViewerComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent implements OnInit {
  private zohoService = inject(ZohoService);
  private authService = inject(AuthService);

  workspaces: ZohoWorkspace[] = [];
  selectedWorkspace: ZohoWorkspace | null = null;
  views: ZohoView[] = [];
  organizations: ZohoOrganization[] = [];
  selectedOrgId: string = '';

  // Workspace Creation
  showCreateWorkspace = false;
  newWorkspaceName = '';
  newWorkspaceDescription = '';

  // View Creation
  showCreateView = false;
  newViewName = '';
  newViewDescription = '';
  newViewType = 'Table'; // Default type

  // View Viewer
  showViewViewer = false;
  currentViewEmbedUrl = '';
  currentViewName = '';

  ngOnInit() {
    this.loadOrganizations();
  }

  loadOrganizations() {
    this.zohoService.getOrganizations().subscribe({
      next: (response) => {
        this.organizations = response.data?.orgs || [];
        if (this.organizations.length > 0) {
          this.selectedOrgId = this.organizations[0].orgId;
          this.loadWorkspaces();
        }
      },
      error: (err) => console.error('Failed to load organizations', err),
    });
  }

  loadWorkspaces() {
    this.zohoService.getWorkspaces().subscribe({
      next: (response) => {
        this.workspaces = response.workspaces || [];
      },
      error: (err) => console.error('Failed to load workspaces', err),
    });
  }

  selectWorkspace(workspace: ZohoWorkspace) {
    this.selectedWorkspace = workspace;
    this.views = [];
    this.showCreateView = false; // Reset view creation form
    this.loadViews(workspace.workspaceId);
  }

  loadViews(workspaceId: string) {
    if (!this.selectedOrgId) return;

    this.zohoService.getViews(workspaceId, this.selectedOrgId).subscribe({
      next: (response) => {
        this.views = response.views || [];
      },
      error: (err) => console.error('Failed to load views', err),
    });
  }

  // Workspace Creation Methods
  toggleCreateWorkspace() {
    this.showCreateWorkspace = !this.showCreateWorkspace;
    this.newWorkspaceName = '';
    this.newWorkspaceDescription = '';
  }

  createWorkspace() {
    if (!this.newWorkspaceName || !this.selectedOrgId) return;

    this.zohoService
      .createWorkspace(this.newWorkspaceName, this.newWorkspaceDescription, this.selectedOrgId)
      .subscribe({
        next: () => {
          this.toggleCreateWorkspace();
          this.loadWorkspaces();
        },
        error: (err) => console.error('Failed to create workspace', err),
      });
  }

  // View Creation Methods
  toggleCreateView() {
    this.showCreateView = !this.showCreateView;
    this.newViewName = '';
    this.newViewDescription = '';
    this.newViewType = 'Table';
  }

  createView() {
    if (!this.selectedWorkspace || !this.newViewName) return;

    this.zohoService
      .createView(
        this.selectedWorkspace.workspaceId,
        this.newViewName,
        this.newViewDescription,
        this.newViewType,
        this.selectedOrgId
      )
      .subscribe({
        next: () => {
          this.toggleCreateView();
          if (this.selectedWorkspace) {
            this.loadViews(this.selectedWorkspace.workspaceId);
          }
        },
        error: (err) => console.error('Failed to create view', err),
      });
  }

  // Workspace Edit/Delete
  editingWorkspaceId: string | null = null;
  editWorkspaceName = '';
  editWorkspaceDescription = '';

  startEditWorkspace(workspace: ZohoWorkspace, event: Event) {
    event.stopPropagation();
    this.editingWorkspaceId = workspace.workspaceId;
    this.editWorkspaceName = workspace.workspaceName;
    this.editWorkspaceDescription = workspace.description;
  }

  cancelEditWorkspace(event: Event) {
    event.stopPropagation();
    this.editingWorkspaceId = null;
  }

  updateWorkspace(event: Event) {
    event.stopPropagation();
    if (!this.editingWorkspaceId || !this.editWorkspaceName) return;

    this.zohoService
      .updateWorkspace(
        this.editingWorkspaceId,
        this.editWorkspaceName,
        this.editWorkspaceDescription,
        this.selectedOrgId
      )
      .subscribe({
        next: () => {
          this.editingWorkspaceId = null;
          this.loadWorkspaces();
        },
        error: (err) => console.error('Failed to update workspace', err),
      });
  }

  deleteWorkspace(workspaceId: string, event: Event) {
    event.stopPropagation();
    if (!confirm('Are you sure you want to delete this workspace?')) return;
    if (!this.selectedOrgId) return;

    this.zohoService.deleteWorkspace(workspaceId, this.selectedOrgId).subscribe({
      next: () => {
        if (this.selectedWorkspace?.workspaceId === workspaceId) {
          this.selectedWorkspace = null;
          this.views = [];
        }
        this.loadWorkspaces();
      },
      error: (err) => console.error('Failed to delete workspace', err),
    });
  }

  // View Edit/Delete
  editingViewId: string | null = null;
  editViewName = '';
  editViewDescription = '';

  startEditView(view: ZohoView) {
    this.editingViewId = view.viewId;
    this.editViewName = view.viewName;
    this.editViewDescription = view.description;
  }

  cancelEditView() {
    this.editingViewId = null;
  }

  updateView() {
    if (!this.selectedWorkspace || !this.editingViewId || !this.editViewName) return;

    this.zohoService
      .updateView(
        this.selectedWorkspace.workspaceId,
        this.editingViewId,
        this.editViewName,
        this.editViewDescription,
        this.selectedOrgId
      )
      .subscribe({
        next: () => {
          this.editingViewId = null;
          if (this.selectedWorkspace) {
            this.loadViews(this.selectedWorkspace.workspaceId);
          }
        },
        error: (err) => console.error('Failed to update view', err),
      });
  }

  deleteView(viewId: string) {
    if (!this.selectedWorkspace) return;
    if (!confirm('Are you sure you want to delete this view?')) return;
    if (!this.selectedOrgId) return;

    this.zohoService
      .deleteView(this.selectedWorkspace.workspaceId, viewId, this.selectedOrgId)
      .subscribe({
        next: () => {
          if (this.selectedWorkspace) {
            this.loadViews(this.selectedWorkspace.workspaceId);
          }
        },
        error: (err) => console.error('Failed to delete view', err),
      });
  }

  openViewViewer(view: ZohoView) {
    if (!this.selectedWorkspace || !this.selectedOrgId) return;

    this.currentViewName = view.viewName;

    this.zohoService
      .getViewUrl(this.selectedWorkspace.workspaceId, view.viewId, this.selectedOrgId)
      .subscribe({
        next: (response) => {
          this.currentViewEmbedUrl = response.data.viewUrl;
          this.showViewViewer = true;
        },
        error: (err) => console.error('Failed to get embed URL', err),
      });
  }

  closeViewViewer() {
    this.showViewViewer = false;
    this.currentViewEmbedUrl = '';
    this.currentViewName = '';
  }

  logout() {
    this.authService.logout();
  }
}
