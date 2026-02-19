import * as k8s from '@kubernetes/client-node';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Kubernetes Client Service
 * Handles all Kubernetes API operations
 */
export class KubernetesClient {
  private k8sApi: k8s.AppsV1Api;
  private coreApi: k8s.CoreV1Api;
  private namespace: string;

  constructor() {
    const kc = new k8s.KubeConfig();
    
    // Load kubeconfig from default location or env var
    const kubeconfigPath = process.env.KUBECONFIG_PATH || 
      process.env.KUBECONFIG || 
      (process.env.HOME || process.env.USERPROFILE) + '/.kube/config';
    
    try {
      kc.loadFromFile(kubeconfigPath);
    } catch (error) {
      // Try loading from default locations
      try {
        kc.loadFromDefault();
      } catch (err) {
        console.warn('Could not load kubeconfig. Using in-cluster config or default.');
        // Will use in-cluster config if running in K8s, or fail gracefully
        try {
          kc.loadFromCluster();
        } catch (clusterErr) {
          console.error('Failed to load Kubernetes config:', clusterErr);
          throw new Error('Kubernetes configuration not found. Please ensure kubeconfig is set up.');
        }
      }
    }

    // Check if KUBERNETES_PROXY is set (for kubectl proxy workaround)
    const proxyUrl = process.env.KUBERNETES_PROXY;
    if (proxyUrl) {
      console.log(`Using Kubernetes proxy: ${proxyUrl}`);
      const currentCluster = kc.getCurrentCluster();
      if (currentCluster) {
        // Override server to use local proxy (bypasses DNS to EKS endpoint)
        (currentCluster as { server: string }).server = proxyUrl;
      }
    }

    this.k8sApi = kc.makeApiClient(k8s.AppsV1Api);
    this.coreApi = kc.makeApiClient(k8s.CoreV1Api);
    
    // Get namespace from env, with fallback
    const envNamespace = process.env.KUBERNETES_NAMESPACE;
    this.namespace = envNamespace || 'mcp-servers';
    
    // Debug: Verify namespace is set
    console.log(`KUBERNETES_NAMESPACE env var: ${envNamespace}`);
    console.log(`Using namespace: ${this.namespace}`);
    
    if (!this.namespace || this.namespace.trim() === '') {
      throw new Error('Kubernetes namespace is not configured. Set KUBERNETES_NAMESPACE environment variable.');
    }
  }

  /**
   * Apply a Deployment manifest
   */
  async applyDeployment(manifest: k8s.V1Deployment): Promise<k8s.V1Deployment> {
    if (!manifest.metadata?.name) {
      throw new Error('Deployment manifest must have metadata.name');
    }
    const name = manifest.metadata.name;
    
    // Try to create first, if it exists, then update
    try {
      const response = await this.k8sApi.createNamespacedDeployment({
        namespace: String(this.namespace),
        body: manifest,
      });
      console.log(`Successfully created Deployment "${name}"`);
      return response;
    } catch (error: any) {
      // If deployment already exists (409 Conflict), update it
      if (error.statusCode === 409 || error.body?.code === 409 || error.code === 409 || 
          error.message?.includes('409') || error.message?.includes('already exists')) {
        console.log(`Deployment "${name}" already exists, updating...`);
        try {
          const response = await this.k8sApi.replaceNamespacedDeployment({
            name: String(name),
            namespace: String(this.namespace),
            body: manifest,
          });
          console.log(`Successfully updated Deployment "${name}"`);
          return response;
        } catch (updateError: any) {
          console.error('Error updating Deployment:', updateError);
          throw updateError;
        }
      }
      // For 404 errors, also try to create (shouldn't happen, but just in case)
      if (error.statusCode === 404 || error.body?.code === 404 || error.code === 404) {
        console.log(`Deployment "${name}" not found, creating...`);
        const response = await this.k8sApi.createNamespacedDeployment({
          namespace: String(this.namespace),
          body: manifest,
        });
        return response;
      }
      // For other errors, rethrow
      console.error(`Error creating Deployment "${name}":`, error.message || error);
      throw error;
    }
  }

  /**
   * Apply a ConfigMap manifest
   */
  async applyConfigMap(manifest: k8s.V1ConfigMap): Promise<k8s.V1ConfigMap> {
    if (!manifest.metadata?.name) {
      throw new Error('ConfigMap manifest must have metadata.name');
    }
    const name = manifest.metadata.name;
    
    // Try to create first, if it exists, then update
    try {
      const response = await this.coreApi.createNamespacedConfigMap({
        namespace: String(this.namespace),
        body: manifest,
      });
      return response;
    } catch (error: any) {
      // If ConfigMap already exists (409 Conflict), update it
      if (error.statusCode === 409 || error.body?.code === 409 || error.message?.includes('409') || error.message?.includes('already exists')) {
        try {
          const response = await this.coreApi.replaceNamespacedConfigMap({
            name: String(name),
            namespace: String(this.namespace),
            body: manifest,
          });
          return response;
        } catch (updateError: any) {
          console.error('Error updating ConfigMap:', updateError);
          throw updateError;
        }
      }
      // For other errors, rethrow
      throw error;
    }
  }

  /**
   * Apply a Secret manifest
   */
  async applySecret(manifest: k8s.V1Secret): Promise<k8s.V1Secret> {
    if (!manifest.metadata?.name) {
      console.error('Secret manifest missing metadata.name:', JSON.stringify(manifest, null, 2));
      throw new Error('Secret manifest must have metadata.name');
    }
    if (!this.namespace) {
      throw new Error(`Namespace is not set. Current namespace: ${this.namespace}`);
    }
    const name = manifest.metadata.name;
    const namespace = this.namespace || 'mcp-servers'; // Ensure namespace is never undefined
    console.log(`Applying Secret "${name}" to namespace "${namespace}"`);
    console.log(`Namespace value check: type=${typeof namespace}, value="${namespace}", isUndefined=${namespace === undefined}`);
    
    // Try to create first, if it exists, then update
    try {
      // Ensure namespace is a valid string
      if (!namespace || typeof namespace !== 'string' || namespace.trim() === '') {
        throw new Error(`Invalid namespace: ${namespace}`);
      }
      // Kubernetes client-node v1.4.0 uses ObjectParamAPI which expects an options object
      const response = await this.coreApi.createNamespacedSecret({
        namespace: String(namespace),
        body: manifest,
      });
      console.log(`Successfully created Secret "${name}"`);
      return response;
    } catch (error: any) {
      // If secret already exists (409 Conflict), update it
      if (error.statusCode === 409 || error.body?.code === 409 || error.message?.includes('409') || error.message?.includes('already exists')) {
        console.log(`Secret "${name}" already exists, updating...`);
        try {
          const namespace = this.namespace || 'mcp-servers';
          const response = await this.coreApi.replaceNamespacedSecret({
            name: String(name),
            namespace: String(namespace),
            body: manifest,
          });
          console.log(`Successfully updated Secret "${name}"`);
          return response;
        } catch (updateError: any) {
          console.error('Error updating Secret:', updateError);
          throw updateError;
        }
      }
      // For other errors, rethrow
      console.error(`Error creating Secret "${name}":`, error.message || error);
      throw error;
    }
  }

  /**
   * Delete a Deployment
   */
  async deleteDeployment(name: string): Promise<void> {
    try {
      await this.k8sApi.deleteNamespacedDeployment({
        name: String(name),
        namespace: String(this.namespace),
        propagationPolicy: 'Foreground',
      });
    } catch (error: any) {
      if (error.statusCode !== 404 && error.body?.code !== 404) {
        throw error;
      }
      // 404 means already deleted, which is fine
    }
  }

  /**
   * Delete a ConfigMap
   */
  async deleteConfigMap(name: string): Promise<void> {
    try {
      await this.coreApi.deleteNamespacedConfigMap({
        name: String(name),
        namespace: String(this.namespace),
      });
    } catch (error: any) {
      if (error.statusCode !== 404 && error.body?.code !== 404) {
        throw error;
      }
    }
  }

  /**
   * Delete a Secret
   */
  async deleteSecret(name: string): Promise<void> {
    try {
      await this.coreApi.deleteNamespacedSecret({
        name: String(name),
        namespace: String(this.namespace),
      });
    } catch (error: any) {
      if (error.statusCode !== 404 && error.body?.code !== 404) {
        throw error;
      }
    }
  }

  /**
   * Get Pod status for a deployment
   */
  async getPodStatus(deploymentName: string): Promise<{
    status: string;
    podName?: string;
    ready: boolean;
  }> {
    if (!this.namespace) {
      console.error('Namespace is not set for getPodStatus');
      return { status: 'unknown', ready: false };
    }
    try {
      const namespace = String(this.namespace || 'mcp-servers');
      console.log(`Getting pod status for deployment "${deploymentName}" in namespace "${namespace}"`);
      const pods = await this.coreApi.listNamespacedPod({
        namespace: namespace,
        labelSelector: `app=${deploymentName}`,
      });

      const items = (pods as any).body?.items || (pods as any).items || [];
      if (items.length === 0) {
        return { status: 'pending', ready: false };
      }

      const pod = items[0];
      const podName = pod.metadata?.name;
      const phase = pod.status?.phase || 'Unknown';
      const ready = pod.status?.containerStatuses?.[0]?.ready || false;

      let status = phase.toLowerCase();
      if (status === 'running' && ready) {
        status = 'running';
      } else if (status === 'running' && !ready) {
        status = 'deploying';
      } else if (status === 'pending') {
        status = 'deploying';
      } else if (status === 'failed' || status === 'error') {
        status = 'failed';
      }

      return {
        status,
        podName,
        ready,
      };
    } catch (error: any) {
      console.error('Error getting pod status:', error);
      return { status: 'unknown', ready: false };
    }
  }

  /**
   * Get Pod logs
   */
  async getPodLogs(deploymentName: string, tailLines: number = 100): Promise<string> {
    try {
      const namespace = String(this.namespace || 'mcp-servers');
      const pods = await this.coreApi.listNamespacedPod({
        namespace: namespace,
        labelSelector: `app=${deploymentName}`,
      });

      const items = (pods as any).body?.items || (pods as any).items || [];
      if (items.length === 0) {
        return 'No pods found for this deployment.';
      }

      const podName = items[0].metadata?.name;
      if (!podName) {
        return 'Pod name not found.';
      }

      const logs = await this.coreApi.readNamespacedPodLog({
        name: String(podName),
        namespace: String(this.namespace),
        tailLines: tailLines,
      });

      return (logs as any).body || logs;
    } catch (error: any) {
      console.error('Error getting pod logs:', error);
      return `Error retrieving logs: ${error.message || 'Unknown error'}`;
    }
  }

  /**
   * Get namespace
   */
  getNamespace(): string {
    return this.namespace;
  }
}

// Export singleton instance
export const k8sClient = new KubernetesClient();
