import React from 'react';
import { Route, Switch } from 'react-router-dom';
import { asyncComponent } from '../components/AsyncComponent';
import store from '@redux/store';
const plots = require.context('@/components/plot', false, /^(.*\.jsx)$/);
const routeNames = plots.keys();
console.log(routeNames);
const routeComponents = [];
routeNames.forEach((item) => {
  let pathName = item.replace(/\.\/|\.jsx/g, '');
  routeComponents.push({
    path: `/chart/${pathName}`,
    component: asyncComponent(() => import(`@/components/plot/${pathName}`)),
  });
});
class ChartRouter extends React.Component {
  render() {
    return (
      <Switch>
        {routeComponents.map((item) => (
          <Route
            exact
            key={item.path}
            path={item.path}
            component={item.component}
          />
        ))}
        {/* {store.getState().menuData.data.map((item) => (
          <Route
            exact
            key={item.path}
            path={item.path}
            component={item.component}
          />
        ))} */}
      </Switch>
    );
  }
}

export default ChartRouter;
