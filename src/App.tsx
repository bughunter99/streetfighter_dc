import { Route, Switch } from 'wouter';
import Layout from './components/layout';
import Overview from './pages/overview';
import Characters from './pages/characters';
import Combat from './pages/combat';
import Demo from './pages/demo';

export default function App() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Overview} />
        <Route path="/characters" component={Characters} />
        <Route path="/combat" component={Combat} />
        <Route path="/demo" component={Demo} />
        <Route>
          <div className="text-center py-24 font-pixel text-2xl" style={{ color: 'hsl(var(--primary))' }}>
            404 — STAGE NOT FOUND
          </div>
        </Route>
      </Switch>
    </Layout>
  );
}
