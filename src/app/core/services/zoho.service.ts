import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, throwError } from 'rxjs';
import { AuthService } from './auth.service';

export interface ZohoWorkspace {
  workspaceId: string;
  workspaceName: string;
  description: string;
  isDefault: string;
}

export interface ZohoWorkspacesResponse {
  workspaces: ZohoWorkspace[];
}

export interface ZohoView {
  viewId: string;
  viewName: string;
  viewType: string;
  description: string;
}

export interface ZohoViewsResponse {
  views: ZohoView[];
}

export interface ZohoOrganization {
  orgId: string;
  orgName: string;
  role: string;
}

export interface ZohoOrganizationsResponse {
  data: {
    orgs: ZohoOrganization[];
  };
}

export interface ViewUrlData {
  viewUrl: string;
}

export interface ZohoViewUrlResponse {
  status: string; // Opcional: podrías usar 'success' | 'error' si son valores fijos
  summary: string;
  data: ViewUrlData;
}

@Injectable({
  providedIn: 'root',
})
export class ZohoService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private apiUrl = 'http://localhost:5025/api/analytics';

  private getHeaders(orgId?: string): HttpHeaders {
    let headers = new HttpHeaders({});

    if (orgId) {
      headers = headers.set('Z-OrgId', orgId);
    }

    return headers;
  }

  private request<T>(method: string, url: string, body?: any, orgId?: string): Observable<T> {
    return this.http
      .request<T>(method, url, {
        body,
        headers: this.getHeaders(orgId),
        observe: 'response',
      })
      .pipe(
        map((response) => response.body as T),
        catchError((error) => {
          if (error.status === 401) {
            this.authService.logout();
          }
          return throwError(() => error);
        })
      );
  }

  getWorkspaces(): Observable<ZohoWorkspacesResponse> {
    return this.request<ZohoWorkspacesResponse>('GET', `${this.apiUrl}/workspaces`);
  }

  getOrganizations(): Observable<ZohoOrganizationsResponse> {
    return this.request<ZohoOrganizationsResponse>('GET', `${this.apiUrl}/orgs`);
  }

  getViews(workspaceId: string, orgId: string): Observable<ZohoViewsResponse> {
    return this.request<ZohoViewsResponse>(
      'GET',
      `${this.apiUrl}/workspaces/${workspaceId}/views`,
      undefined,
      orgId
    );
  }

  createWorkspace(name: string, description: string, orgId: string): Observable<any> {
    return this.request<any>('POST', `${this.apiUrl}/workspaces`, { name, description }, orgId);
  }

  createView(
    workspaceId: string,
    name: string,
    description: string,
    viewType: string,
    orgId: string
  ): Observable<any> {
    return this.request<any>(
      'POST',
      `${this.apiUrl}/workspaces/${workspaceId}/views`,
      {
        name,
        description,
        viewType,
      },
      orgId
    );
  }

  updateWorkspace(
    workspaceId: string,
    name: string,
    description: string,
    orgId: string
  ): Observable<any> {
    return this.request<any>(
      'PUT',
      `${this.apiUrl}/workspaces/${workspaceId}`,
      {
        name,
        description,
      },
      orgId
    );
  }

  deleteWorkspace(workspaceId: string, orgId: string): Observable<any> {
    return this.request<any>(
      'DELETE',
      `${this.apiUrl}/workspaces/${workspaceId}`,
      undefined,
      orgId
    );
  }

  updateView(
    workspaceId: string,
    viewId: string,
    name: string,
    description: string,
    orgId: string
  ): Observable<any> {
    return this.request<any>(
      'PUT',
      `${this.apiUrl}/workspaces/${workspaceId}/views/${viewId}`,
      {
        name,
        description,
      },
      orgId
    );
  }

  deleteView(workspaceId: string, viewId: string, orgId: string): Observable<any> {
    return this.request<any>(
      'DELETE',
      `${this.apiUrl}/workspaces/${workspaceId}/views/${viewId}`,
      undefined,
      orgId
    );
  }

  getViewUrl(workspaceId: string, viewId: string, orgId: string): Observable<ZohoViewUrlResponse> {
    return this.request<ZohoViewUrlResponse>(
      'GET',
      `${this.apiUrl}/workspaces/${workspaceId}/views/${viewId}`,
      undefined,
      orgId
    );
  }
}
