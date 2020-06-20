//创建异步加载组件的方法
import React, { Component } from "react";
import {
  methodsContext,
  backendContext,
  projectManageContext
} from "../containers/methodsContext";

export function asyncComponent(importComponent) {
  class AsyncComponent extends Component {
    constructor(props) {
      super(props);
      this.state = {
        component: null
      };
    }

    async componentDidMount() {
      const { default: component } = await importComponent();
      this.setState({
        component: component
      });
    }

    render() {
      const ComponentElement = this.state.component;
      return ComponentElement ? (
        <methodsContext.Consumer>
          {value => <ComponentElement {...this.props} args={value.args} />}
        </methodsContext.Consumer>
      ) : null;
    }
  }

  return AsyncComponent;
}

export function asyncBackendComponent(importComponent) {
  class AsyncComponent extends Component {
    constructor(props) {
      super(props);
      this.state = {
        component: null
      };
    }

    async componentDidMount() {
      const { default: component } = await importComponent();
      this.setState({
        component: component
      });
    }

    render() {
      const ComponentElement = this.state.component;
      return ComponentElement ? (
        <backendContext.Consumer>
          {value => <ComponentElement {...this.props} args={value.args} />}
        </backendContext.Consumer>
      ) : null;
    }
  }

  return AsyncComponent;
}

export function asyncProjectMangeComponent(importComponent) {
  class AsyncComponent extends Component {
    constructor(props) {
      super(props);
      this.state = {
        component: null
      };
    }

    async componentDidMount() {
      const { default: component } = await importComponent();
      this.setState({
        component: component
      });
    }

    render() {
      const ComponentElement = this.state.component;
      return ComponentElement ? (
        <projectManageContext.Consumer>
          {value => <ComponentElement {...this.props} args={value} />}
        </projectManageContext.Consumer>
      ) : null;
    }
  }

  return AsyncComponent;
}

export function asyncAnalysisComponent(importComponent) {
  class AsyncComponent extends Component {
    constructor(props) {
      super(props);
      this.state = {
        component: null
      };
    }

    async componentDidMount() {
      const { default: component } = await importComponent();
      this.setState({
        component: component
      });
    }

    render() {
      const ComponentElement = this.state.component;
      return ComponentElement ? <ComponentElement {...this.props} /> : null;
    }
  }

  return AsyncComponent;
}

export function asyncProcessComponent(importComponent) {
  class AsyncComponent extends Component {
    constructor(props) {
      super(props);
      this.state = {
        component: null
      };
    }

    async componentDidMount() {
      const { default: component } = await importComponent();
      this.setState({
        component: component
      });
    }

    render() {
      const ComponentElement = this.state.component;
      return ComponentElement ? <ComponentElement {...this.props} /> : null;
    }
  }

  return AsyncComponent;
}
export function asyncProjectComponent(importComponent) {
  class AsyncComponent extends Component {
    constructor(props) {
      super(props);
      this.state = {
        component: null
      };
    }

    async componentDidMount() {
      const { default: component } = await importComponent();
      this.setState({
        component: component
      });
    }

    render() {
      const ComponentElement = this.state.component;
      return ComponentElement ? <ComponentElement {...this.props} /> : null;
    }
  }

  return AsyncComponent;
}
