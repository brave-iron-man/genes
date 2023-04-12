import React from "react";
import { Route, Switch } from "react-router-dom";
import { asyncComponent } from "../components/AsyncComponent";
import store from "@redux/store";
class ChartRouter extends React.Component {
  render() {
    return (
      <Switch>
        {store.getState().menuData.data.map((item) => (
          <Route
            exact
            key={item.path}
            path={item.path}
            component={item.component}
          />
        ))}
      </Switch>
    );
  }
}

export default ChartRouter;
