# LadaraFrontend

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 20.1.6.

## Administrator product creation

Administrators can create products from the dashboard. Name, category, price
and stock are required; description, product code and one product-card image
are optional. Select an image using the file picker or drag and drop it.
The backend accepts JPEG, PNG and WebP files up to 5 MB and stores uploads
locally; see the backend documentation for persistence requirements. Product
creation is protected by the administrator guard and by backend authorization.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with Jest, use the following command:

```bash
npm test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
