pipeline {
    agent any

    environment {
        BACKEND_IMAGE = "mantra-backend"
        FRONTEND_IMAGE = "mantra-frontend"
        DOCKER_TAG = "${env.BUILD_ID}"
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build & Push Images') {
            steps {
                script {
                    // Build Backend
                    sh "docker build -t ${BACKEND_IMAGE}:${DOCKER_TAG} -f Dockerfile.backend ."
                    sh "docker tag ${BACKEND_IMAGE}:${DOCKER_TAG} ${BACKEND_IMAGE}:latest"
                    
                    // Build Frontend
                    sh "docker build -t ${FRONTEND_IMAGE}:${DOCKER_TAG} -f Dockerfile.frontend ."
                    sh "docker tag ${FRONTEND_IMAGE}:${DOCKER_TAG} ${FRONTEND_IMAGE}:latest"
                }
            }
        }

        stage('Deploy to Dev') {
            steps {
                echo 'Deploying to Dev Cluster...'
                sh "kubectl kustomize k8s/overlays/dev | kubectl apply -f -"
            }
        }

        stage('Deploy to Prod') {
            when {
                branch 'main'
            }
            steps {
                input message: 'Promote to Production?', ok: 'Deploy'
                echo 'Deploying to Prod Cluster...'
                sh "kubectl kustomize k8s/overlays/prod | kubectl apply -f -"
            }
        }
    }
}
