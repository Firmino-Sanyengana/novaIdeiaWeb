# Dockerfile para o site estático "Finanças Angola"
# Imagem final baseada em nginx:alpine (leve, ideal para deploy via Dokploy)

FROM nginx:1.27-alpine

# Remove a configuração e a página padrão do Nginx
RUN rm -rf /usr/share/nginx/html/* \
    && rm -f /etc/nginx/conf.d/default.conf

# Copia a configuração personalizada do Nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copia os ficheiros estáticos do projecto
COPY index.html /usr/share/nginx/html/
COPY calculadora.html /usr/share/nginx/html/
COPY login.html /usr/share/nginx/html/
COPY css/ /usr/share/nginx/html/css/
COPY js/ /usr/share/nginx/html/js/

# Ajusta permissões (boas práticas de segurança)
RUN chown -R nginx:nginx /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
    CMD wget -q --spider http://127.0.0.1/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]
