import { useState, useEffect } from "react";
import { HumanReadable, Precise, BlocksToDays, ErasToDays, Percentage, PermillToPercent, ArrayLength } from "./utilities/filters";
import { getApi, getRpcEndpoint } from "./utilities/api";

/*
This component connects to the Polkadot/Kusama APIs and renders the response data.
It can be used in Docusaurus markdown by adding the following lines anywhere within the file.

import RPC from "./../../components/RPC-Connection";
<RPC network="polkadot" path="query.staking.validatorCount" defaultValue="150"/>
*/

function RPC({ network, path, defaultValue, filter = undefined }) {
	const [returnValue, setReturnValue] = useState('');
	network = network.toLowerCase();

	useEffect(() => {
		// Set default as a fallback if anything fails
		if (filter !== undefined) {
			// Apply filter to default value to match formatting of RPC result
			applyFilter(defaultValue.toString(), filter, network, setReturnValue)
		} else {
			setReturnValue(defaultValue.toString());
		}

		// Set socket connection
		const wsUrl = getRpcEndpoint(network);

		// Apply default value if network is not recognized
		if (wsUrl === undefined) {
			console.log("Failed to connect to a valid websocket, applying default");
		} else {
			// Otherwise attempt to connect to RPC
			const connect = async () => {
				const newValue = await syncData(network, path, setReturnValue);
				if (newValue === undefined) {
					// There was an issue with the request, use default
					return;
				} else if (filter !== undefined) {
					// Apply filter to retrieved value if a filter is provided
					applyFilter(newValue, filter, network, setReturnValue)
				} else {
					// Apply value as-is
					setReturnValue(newValue);
				}
			}
			try {
				connect();
			} catch (error) {
				console.log(error);
			}
		}
	}, []);

	return (returnValue)
}

// Fetch chain data
async function syncData(network, path, setReturnValue) {
	let chainValue = undefined;
	const wsUrl = getRpcEndpoint(network);

	// If no valid socket url is provided
	if (wsUrl === undefined) {
		return;
	} else {
		// Connect
		const api = await getApi(network);
		if (!api) {
			return;
		}
		let value = api;

		// Build API call
		const pathParameters = path.split(".");
		pathParameters.forEach(param => {
			if (param in value) {
				value = value[param];
			}
		});

		// Process constants and queries based on parameters prefix
		switch (pathParameters[0]) {
			case "consts":
				chainValue = value.toString();
				break;
			case "query":
				chainValue = await value();
				chainValue = chainValue.toString();
				break;
			default:
				console.log(`Unknown path prefix (${pathParameters[0]}) in ${path}`);
		}

		return chainValue;
	}
}

// Post-processing functions
function applyFilter(value, filter, network, setReturnValue) {
	switch (filter) {
		case "humanReadable":
			HumanReadable(value, network, setReturnValue);
			break;
		case "precise":
			Precise(value, network, setReturnValue);
			break;
		case "blocksToDays":
			BlocksToDays(value, setReturnValue);
			break;
		case "erasToDays":
			ErasToDays(value, setReturnValue, network);
			break;
		case "percentage":
			Percentage(value, setReturnValue);
			break;
		case "permillToPercent":
			PermillToPercent(value, setReturnValue);
			break;
		case "arrayLength":
			ArrayLength(value, setReturnValue);
			break;
		default:
			console.log("Ignoring unknown filter type");
			return;
	}
}

export default RPC;
